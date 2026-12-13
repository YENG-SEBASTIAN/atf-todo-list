import { createContext } from 'react';

import type { LoadStatus, TodoItem, TodoList } from '../types';

export interface ListsContextValue {
  lists: TodoList[];
  status: LoadStatus;
  error: string | null;
  reload: () => Promise<void>;
  createList: (name: string) => Promise<TodoList>;
  renameList: (id: string, name: string) => Promise<TodoList>;
  deleteList: (id: string) => Promise<void>;
  syncListCounts: (listId: string, tasks: TodoItem[]) => void;
}

export const ListsContext = createContext<ListsContextValue | null>(null);
