import type { TodoList } from '../types';
import { api } from './api';

export const listService = {
  async getAll(): Promise<TodoList[]> {
    const { data } = await api.get<TodoList[]>('/lists/');
    return data;
  },

  async create(name: string): Promise<TodoList> {
    const { data } = await api.post<TodoList>('/lists/', { name });
    return data;
  },

  async rename(id: string, name: string): Promise<TodoList> {
    const { data } = await api.patch<TodoList>(`/lists/${id}/`, { name });
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/lists/${id}/`);
  },
};
