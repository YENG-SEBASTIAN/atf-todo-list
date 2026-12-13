import type { TaskUpdatePayload, TodoItem } from '../types';
import { api } from './api';

export const taskService = {
  async getForList(listId: string, signal?: AbortSignal): Promise<TodoItem[]> {
    const { data } = await api.get<TodoItem[]>(`/lists/${listId}/items/`, { signal });
    return data;
  },

  async create(listId: string, text: string): Promise<TodoItem> {
    const { data } = await api.post<TodoItem>(`/lists/${listId}/items/`, { text });
    return data;
  },

  async update(id: string, payload: TaskUpdatePayload): Promise<TodoItem> {
    const { data } = await api.patch<TodoItem>(`/items/${id}/`, payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/items/${id}/`);
  },
};
