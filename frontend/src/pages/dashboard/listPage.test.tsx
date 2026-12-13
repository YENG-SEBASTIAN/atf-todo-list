import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '../../services/authService';
import { listService } from '../../services/listService';
import { taskService } from '../../services/taskService';
import { apiError, makeList, makeTask, renderApp, testUser } from '../../test/helpers';

vi.mock('../../services/authService');
vi.mock('../../services/listService');
vi.mock('../../services/taskService');

const list = makeList({ id: 'list-1', name: 'Work', total_tasks: 2, open_tasks: 1 });
const openTask = makeTask({ id: 't1', text: 'Write report' });
const doneTask = makeTask({ id: 't2', text: 'Send invoice', is_completed: true });

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => (resolve = res));
  return { promise, resolve };
}

beforeEach(() => {
  vi.mocked(authService.me).mockResolvedValue(testUser);
  vi.mocked(listService.getAll).mockResolvedValue([list]);
  vi.mocked(taskService.getForList).mockResolvedValue([doneTask, openTask]);
});

describe('ListPage', () => {
  it('shows outstanding and completed tasks in separate sections', async () => {
    renderApp('/lists/list-1');

    const todo = await screen.findByRole('region', { name: /to do/i });
    const completed = screen.getByRole('region', { name: /completed/i });
    expect(within(todo).getByText('Write report')).toBeInTheDocument();
    expect(within(completed).getByText('Send invoice')).toBeInTheDocument();
    expect(screen.getByText('1 open task')).toBeInTheDocument();
  });

  it('adds a task after the server confirms it', async () => {
    vi.mocked(taskService.create).mockResolvedValue(makeTask({ id: 't3', text: 'Plan sprint' }));
    const { user } = renderApp('/lists/list-1');

    const input = await screen.findByLabelText(/new task/i);
    await user.click(screen.getByRole('button', { name: /add/i }));
    expect(screen.getByText(/task can't be empty/i)).toBeInTheDocument();

    await user.type(input, 'Plan sprint{Enter}');
    expect(taskService.create).toHaveBeenCalledWith('list-1', 'Plan sprint');
    expect(await screen.findByText('Plan sprint')).toBeInTheDocument();
    expect(await screen.findByText('2 open tasks')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('only marks a task complete once the server confirms', async () => {
    const pending = deferred<ReturnType<typeof makeTask>>();
    vi.mocked(taskService.update).mockReturnValue(pending.promise);
    const { user } = renderApp('/lists/list-1');

    const checkbox = await screen.findByRole('checkbox', { name: /mark “write report” as completed/i });
    await user.click(checkbox);
    expect(taskService.update).toHaveBeenCalledWith('t1', { is_completed: true });
    expect(checkbox).not.toBeChecked();

    pending.resolve({ ...openTask, is_completed: true });
    expect(await screen.findByRole('checkbox', { name: /mark “write report” as not completed/i })).toBeChecked();
    expect(await screen.findByText('0 open tasks')).toBeInTheDocument();
  });

  it('reopens a completed task', async () => {
    vi.mocked(taskService.update).mockResolvedValue({ ...doneTask, is_completed: false });
    const { user } = renderApp('/lists/list-1');

    await user.click(await screen.findByRole('checkbox', { name: /mark “send invoice” as not completed/i }));
    expect(taskService.update).toHaveBeenCalledWith('t2', { is_completed: false });
    expect(await screen.findByText('2 open tasks')).toBeInTheDocument();
  });

  it('edits task text inline', async () => {
    vi.mocked(taskService.update).mockResolvedValue({ ...openTask, text: 'Write final report' });
    const { user } = renderApp('/lists/list-1');

    await user.click(await screen.findByRole('button', { name: /edit “write report”/i }));
    const editInput = screen.getByLabelText(/edit task/i);
    await user.clear(editInput);
    await user.type(editInput, 'Write final report{Enter}');

    expect(taskService.update).toHaveBeenCalledWith('t1', { text: 'Write final report' });
    expect(await screen.findByText('Write final report')).toBeInTheDocument();
  });

  it('asks for confirmation before deleting a task', async () => {
    vi.mocked(taskService.remove).mockResolvedValue();
    const { user } = renderApp('/lists/list-1');

    await user.click(await screen.findByRole('button', { name: /delete “write report”/i }));
    const dialog = screen.getByRole('dialog', { name: /delete this task/i });

    await user.click(within(dialog).getByRole('button', { name: /cancel/i }));
    expect(taskService.remove).not.toHaveBeenCalled();
    expect(screen.getByText('Write report')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete “write report”/i }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: /delete task/i }));

    expect(taskService.remove).toHaveBeenCalledWith('t1');
    await waitFor(() => expect(screen.queryByText('Write report')).not.toBeInTheDocument());
  });

  it('renames the list', async () => {
    vi.mocked(listService.rename).mockResolvedValue({ ...list, name: 'Office' });
    const { user } = renderApp('/lists/list-1');

    await user.click(await screen.findByRole('button', { name: /rename/i }));
    const input = within(screen.getByRole('dialog')).getByLabelText(/list name/i);
    await user.clear(input);
    await user.type(input, 'Office{Enter}');

    expect(listService.rename).toHaveBeenCalledWith('list-1', 'Office');
    expect(await screen.findByRole('heading', { name: 'Office', level: 1 })).toBeInTheDocument();
  });

  it('confirms before deleting the list, then returns to the overview', async () => {
    vi.mocked(listService.remove).mockResolvedValue();
    const { user } = renderApp('/lists/list-1');

    await user.click(await screen.findByRole('button', { name: /^delete$/i }));
    const dialog = screen.getByRole('dialog', { name: /delete this list/i });
    expect(dialog).toHaveTextContent(/2 tasks will be permanently deleted/i);

    await user.click(within(dialog).getByRole('button', { name: /delete list/i }));
    expect(listService.remove).toHaveBeenCalledWith('list-1');
    expect(await screen.findByText(/overview of your lists/i)).toBeInTheDocument();
  });

  it('shows “not found” for a list the user does not own', async () => {
    vi.mocked(taskService.getForList).mockRejectedValue(apiError(404, { detail: 'Not found.' }));
    renderApp('/lists/someone-elses-list');
    expect(await screen.findByRole('heading', { name: /list not found/i })).toBeInTheDocument();
  });

  it('shows an error with retry when tasks fail to load', async () => {
    vi.mocked(taskService.getForList).mockRejectedValueOnce(apiError(500, {})).mockResolvedValueOnce([openTask]);
    const { user } = renderApp('/lists/list-1');

    expect(await screen.findByText(/couldn’t load tasks/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText('Write report')).toBeInTheDocument();
  });
});
