import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { listService } from '../services/listService';
import type { LoadStatus, TodoItem, TodoList } from '../types';
import { parseApiError } from '../utils/apiError';
import { countOpenTasks } from '../utils/stats';
import { ListsContext } from './ListsContext';

export default function ListsProvider({ children }: { children: ReactNode }) {
  const [lists, setLists] = useState<TodoList[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const fetchLists = useCallback(
    (isActive: () => boolean = () => true) =>
      listService
        .getAll()
        .then((data) => {
          if (!isActive()) return;
          setLists(data);
          setStatus('success');
        })
        .catch((err) => {
          if (!isActive()) return;
          setError(parseApiError(err, 'We couldn’t load your lists.').message);
          setStatus('error');
        }),
    [],
  );

  useEffect(() => {
    let active = true;
    void fetchLists(() => active);
    return () => {
      active = false;
    };
  }, [fetchLists]);

  const reload = useCallback(async () => {
    setStatus('loading');
    setError(null);
    await fetchLists();
  }, [fetchLists]);

  const createList = useCallback(async (name: string) => {
    const created = await listService.create(name.trim());
    setLists((current) => [created, ...current]);
    return created;
  }, []);

  const renameList = useCallback(async (id: string, name: string) => {
    const updated = await listService.rename(id, name.trim());
    setLists((current) => current.map((list) => (list.id === id ? updated : list)));
    return updated;
  }, []);

  const deleteList = useCallback(async (id: string) => {
    await listService.remove(id);
    setLists((current) => current.filter((list) => list.id !== id));
  }, []);

  const syncListCounts = useCallback((listId: string, tasks: TodoItem[]) => {
    const total = tasks.length;
    const open = countOpenTasks(tasks);
    setLists((current) => {
      const target = current.find((list) => list.id === listId);
      if (!target || (target.total_tasks === total && target.open_tasks === open)) return current;
      return current.map((list) =>
        list.id === listId ? { ...list, total_tasks: total, open_tasks: open } : list,
      );
    });
  }, []);

  const value = useMemo(
    () => ({ lists, status, error, reload, createList, renameList, deleteList, syncListCounts }),
    [lists, status, error, reload, createList, renameList, deleteList, syncListCounts],
  );

  return <ListsContext.Provider value={value}>{children}</ListsContext.Provider>;
}
