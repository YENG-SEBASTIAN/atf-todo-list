import { useCallback, useEffect, useState } from 'react';

import { taskService } from '../services/taskService';
import type { TaskUpdatePayload, TodoItem } from '../types';
import { parseApiError } from '../utils/apiError';
import { sortTasks } from '../utils/stats';
import { useLists } from './useLists';

export type TasksStatus = 'loading' | 'success' | 'error' | 'not-found';

interface TasksResult {
  key: string;
  status: Exclude<TasksStatus, 'loading'>;
  tasks: TodoItem[];
  error: string | null;
}

export function useTasks(listId: string | undefined) {
  const { syncListCounts } = useLists();
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<TasksResult | null>(null);
  const requestKey = `${listId}:${reloadCount}`;

  useEffect(() => {
    if (!listId) return;
    const controller = new AbortController();

    taskService
      .getForList(listId, controller.signal)
      .then((items) => setResult({ key: requestKey, status: 'success', tasks: sortTasks(items), error: null }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        const parsed = parseApiError(err, 'We couldn’t load the tasks in this list.');
        setResult({
          key: requestKey,
          status: parsed.status === 404 ? 'not-found' : 'error',
          tasks: [],
          error: parsed.message,
        });
      });

    return () => controller.abort();
  }, [listId, requestKey]);

  const current = result?.key === requestKey ? result : null;

  useEffect(() => {
    if (listId && current?.status === 'success') syncListCounts(listId, current.tasks);
  }, [listId, current, syncListCounts]);

  const applyToTasks = useCallback(
    (update: (tasks: TodoItem[]) => TodoItem[]) =>
      setResult((previous) =>
        previous && previous.key === requestKey ? { ...previous, tasks: sortTasks(update(previous.tasks)) } : previous,
      ),
    [requestKey],
  );

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const addTask = useCallback(
    async (text: string) => {
      if (!listId) return;
      const created = await taskService.create(listId, text.trim());
      applyToTasks((tasks) => [...tasks, created]);
    },
    [listId, applyToTasks],
  );

  const updateTask = useCallback(
    async (id: string, payload: TaskUpdatePayload) => {
      const updated = await taskService.update(id, payload);
      applyToTasks((tasks) => tasks.map((task) => (task.id === id ? updated : task)));
    },
    [applyToTasks],
  );

  const removeTask = useCallback(
    async (id: string) => {
      await taskService.remove(id);
      applyToTasks((tasks) => tasks.filter((task) => task.id !== id));
    },
    [applyToTasks],
  );

  return {
    tasks: current?.tasks ?? [],
    status: (current?.status ?? 'loading') as TasksStatus,
    error: current?.error ?? null,
    reload,
    addTask,
    updateTask,
    removeTask,
  };
}
