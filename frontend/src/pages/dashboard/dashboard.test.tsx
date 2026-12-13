import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '../../services/authService';
import { listService } from '../../services/listService';
import { taskService } from '../../services/taskService';
import { apiError, makeList, renderApp, testUser } from '../../test/helpers';

vi.mock('../../services/authService');
vi.mock('../../services/listService');
vi.mock('../../services/taskService');

beforeEach(() => {
  vi.mocked(authService.me).mockResolvedValue(testUser);
  vi.mocked(taskService.getForList).mockResolvedValue([]);
});

describe('DashboardPage', () => {
  it('shows statistics calculated from the user’s lists', async () => {
    vi.mocked(listService.getAll).mockResolvedValue([
      makeList({ id: 'a', name: 'Work', total_tasks: 5, open_tasks: 2 }),
      makeList({ id: 'b', name: 'Home', total_tasks: 3, open_tasks: 3 }),
    ]);
    renderApp('/dashboard');

    const stats = await screen.findByRole('region', { name: /task statistics/i });
    expect(within(stats).getByText('Total tasks').nextSibling).toHaveTextContent('8');
    expect(within(stats).getByText('Open tasks').nextSibling).toHaveTextContent('5');
    expect(within(stats).getByText('Completed').nextSibling).toHaveTextContent('3');
    expect(within(stats).getByText('Lists').nextSibling).toHaveTextContent('2');
    expect(screen.getByRole('img', { name: /tasks completed: 38%/i })).toBeInTheDocument();
  });

  it('shows an empty state when there are no lists', async () => {
    vi.mocked(listService.getAll).mockResolvedValue([]);
    renderApp('/dashboard');
    expect(await screen.findByText(/no lists yet/i, { selector: 'h3' })).toBeInTheDocument();
  });

  it('shows an error with a retry action when lists fail to load', async () => {
    vi.mocked(listService.getAll).mockRejectedValueOnce(apiError(500, {})).mockResolvedValueOnce([makeList()]);
    const { user } = renderApp('/dashboard');

    expect(await screen.findByText(/couldn’t load your dashboard/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByRole('heading', { name: 'Work' })).toBeInTheDocument();
  });

  it('creates a list and opens it once the server confirms', async () => {
    vi.mocked(listService.getAll).mockResolvedValue([]);
    vi.mocked(listService.create).mockResolvedValue(makeList({ id: 'new', name: 'Groceries' }));
    const { user } = renderApp('/dashboard');

    await user.click(await screen.findByRole('button', { name: /create your first list/i }));
    const dialog = screen.getByRole('dialog', { name: /create a new list/i });

    await user.click(within(dialog).getByRole('button', { name: /create list/i }));
    expect(within(dialog).getByText(/list name can't be empty/i)).toBeInTheDocument();
    expect(listService.create).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText(/list name/i), 'Groceries');
    await user.click(within(dialog).getByRole('button', { name: /create list/i }));

    expect(listService.create).toHaveBeenCalledWith('Groceries');
    expect(await screen.findByRole('heading', { name: 'Groceries', level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
