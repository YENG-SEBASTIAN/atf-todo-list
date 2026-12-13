import { ChevronRight, ListTodo, Pencil, RotateCw, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import Alert from '../../components/common/Alert';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import Skeleton from '../../components/common/Skeleton';
import ListFormModal from '../../components/lists/ListFormModal';
import TaskComposer from '../../components/tasks/TaskComposer';
import TaskList from '../../components/tasks/TaskList';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useLists } from '../../hooks/useLists';
import { useTasks } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import type { TodoItem } from '../../types';
import { getAccentClasses } from '../../utils/accent';
import { parseApiError } from '../../utils/apiError';
import { cn } from '../../utils/cn';
import { pluralize, toPercent } from '../../utils/format';

function NotFound() {
  return (
    <div className="rounded-3xl border border-line bg-surface shadow-xs">
      <EmptyState
        icon={<SearchX />}
        tone="amber"
        title="List not found"
        description="This list doesn’t exist or isn’t yours to view."
        action={
          <Link to="/dashboard" className="font-semibold text-teal-strong hover:underline">
            Back to overview
          </Link>
        }
      />
    </div>
  );
}

function TasksSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading tasks">
      {[0, 1, 2, 3].map((key) => (
        <Skeleton key={key} className="h-14 rounded-2xl" />
      ))}
    </div>
  );
}

export default function ListPage() {
  const { listId } = useParams<{ listId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { lists, status: listsStatus, error: listsError, reload: reloadLists, renameList, deleteList } = useLists();
  const { tasks, status, error, reload, addTask, updateTask, removeTask } = useTasks(listId);

  const [isRenaming, setRenaming] = useState(false);
  const [isConfirmingListDelete, setConfirmingListDelete] = useState(false);
  const [isDeletingList, setDeletingList] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<TodoItem | null>(null);
  const [isDeletingTask, setDeletingTask] = useState(false);

  const list = lists.find((item) => item.id === listId);
  useDocumentTitle(list?.name);

  if (listsStatus === 'loading') {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-44 rounded-3xl" />
        <TasksSkeleton />
      </div>
    );
  }

  if (listsStatus === 'error') {
    return (
      <Alert
        title="Couldn’t load this list"
        action={
          <Button variant="secondary" size="sm" leftIcon={<RotateCw />} onClick={() => void reloadLists()}>
            Retry
          </Button>
        }
      >
        {listsError}
      </Alert>
    );
  }

  if (!list || status === 'not-found') return <NotFound />;

  const accent = getAccentClasses(list.id);
  const completed = list.total_tasks - list.open_tasks;
  const progress = toPercent(completed, list.total_tasks);

  async function handleRename(name: string) {
    const updated = await renameList(list!.id, name);
    setRenaming(false);
    showToast({ type: 'success', title: 'List renamed', message: `Now called “${updated.name}”.` });
  }

  async function handleDeleteList() {
    setDeletingList(true);
    try {
      await deleteList(list!.id);
      showToast({ type: 'success', title: 'List deleted', message: `“${list!.name}” and its tasks were removed.` });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      showToast({ type: 'error', title: 'Couldn’t delete list', message: parseApiError(err).message });
      setDeletingList(false);
      setConfirmingListDelete(false);
    }
  }

  async function handleDeleteTask() {
    if (!taskToDelete) return;
    setDeletingTask(true);
    try {
      await removeTask(taskToDelete.id);
      showToast({ type: 'success', title: 'Task deleted' });
      setTaskToDelete(null);
    } catch (err) {
      showToast({ type: 'error', title: 'Couldn’t delete task', message: parseApiError(err).message });
    } finally {
      setDeletingTask(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted">
        <Link to="/dashboard" className="font-medium text-muted hover:text-navy">
          Overview
        </Link>
        <ChevronRight className="size-4" aria-hidden="true" />
        <span className="truncate font-medium text-ink" aria-current="page">
          {list.name}
        </span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <span className={cn('pointer-events-none absolute -top-16 -right-16 size-48 rounded-full opacity-60', accent.soft)} aria-hidden="true" />
        <span className={cn('absolute inset-x-0 top-0 z-10 h-1.5', accent.solid)} aria-hidden="true" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className={cn('inline-flex size-12 shrink-0 items-center justify-center rounded-2xl', accent.soft, accent.text)} aria-hidden="true">
              <ListTodo className="size-6" />
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="text-2xl break-words sm:text-3xl">{list.name}</h1>
              <div className="flex flex-wrap gap-2">
                <Badge tone={list.open_tasks > 0 ? 'amber' : 'neutral'}>{pluralize(list.open_tasks, 'open task')}</Badge>
                <Badge tone="success">{completed} completed</Badge>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" size="sm" leftIcon={<Pencil />} onClick={() => setRenaming(true)}>
              Rename
            </Button>
            <Button variant="dangerGhost" size="sm" leftIcon={<Trash2 />} onClick={() => setConfirmingListDelete(true)}>
              Delete
            </Button>
          </div>
        </div>

        <div className="relative mt-6 flex items-center gap-3">
          <ProgressBar value={progress} label={`${list.name} progress`} fillClassName={accent.solid} className="h-2.5 flex-1" />
          <span className={cn('text-sm font-bold', accent.text)}>{progress}%</span>
        </div>
      </header>

      <section aria-label="Tasks" className="flex flex-col gap-6">
        <TaskComposer onAdd={addTask} />

        {status === 'loading' && <TasksSkeleton />}

        {status === 'error' && (
          <Alert
            title="Couldn’t load tasks"
            action={
              <Button variant="secondary" size="sm" leftIcon={<RotateCw />} onClick={reload}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {status === 'success' && (
          <TaskList
            tasks={tasks}
            onToggle={(task) => updateTask(task.id, { is_completed: !task.is_completed })}
            onSave={(task, text) => updateTask(task.id, { text })}
            onRequestDelete={setTaskToDelete}
          />
        )}
      </section>

      {isRenaming && (
        <ListFormModal mode="rename" initialName={list.name} onClose={() => setRenaming(false)} onSubmit={handleRename} />
      )}

      <ConfirmDialog
        isOpen={isConfirmingListDelete}
        title="Delete this list?"
        message={
          <>
            <strong>“{list.name}”</strong> and its {pluralize(list.total_tasks, 'task')} will be permanently deleted. This
            can’t be undone.
          </>
        }
        confirmLabel="Delete list"
        isLoading={isDeletingList}
        onConfirm={handleDeleteList}
        onCancel={() => setConfirmingListDelete(false)}
      />

      <ConfirmDialog
        isOpen={taskToDelete !== null}
        title="Delete this task?"
        message={
          <>
            <strong>“{taskToDelete?.text}”</strong> will be permanently deleted.
          </>
        }
        confirmLabel="Delete task"
        isLoading={isDeletingTask}
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
