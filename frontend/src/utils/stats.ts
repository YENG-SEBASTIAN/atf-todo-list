import type { TodoItem, TodoList } from '../types';
import { toPercent } from './format';

export interface TaskStats {
  totalTasks: number;
  openTasks: number;
  completedTasks: number;
  listCount: number;
  completionRate: number;
}

export function computeStats(lists: TodoList[]): TaskStats {
  const totalTasks = lists.reduce((sum, list) => sum + list.total_tasks, 0);
  const openTasks = lists.reduce((sum, list) => sum + list.open_tasks, 0);
  const completedTasks = totalTasks - openTasks;
  return {
    totalTasks,
    openTasks,
    completedTasks,
    listCount: lists.length,
    completionRate: toPercent(completedTasks, totalTasks),
  };
}

export function sortTasks(tasks: TodoItem[]): TodoItem[] {
  return [...tasks].sort((a, b) => {
    if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
    return a.created_at.localeCompare(b.created_at);
  });
}

export function countOpenTasks(tasks: TodoItem[]): number {
  return tasks.filter((task) => !task.is_completed).length;
}
