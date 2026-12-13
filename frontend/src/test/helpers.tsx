import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { MemoryRouter } from 'react-router';

import App from '../App';
import type { TodoItem, TodoList, User } from '../types';

const NOW = new Date().toISOString();

export const testUser: User = {
  id: 'user-1',
  username: 'ama',
  email: 'ama@example.com',
  created_at: NOW,
  updated_at: NOW,
};

export function makeList(overrides: Partial<TodoList> = {}): TodoList {
  return { id: 'list-1', name: 'Work', total_tasks: 0, open_tasks: 0, created_at: NOW, updated_at: NOW, ...overrides };
}

export function makeTask(overrides: Partial<TodoItem> = {}): TodoItem {
  return {
    id: 'task-1',
    todo_list: 'list-1',
    text: 'Write report',
    is_completed: false,
    created_at: NOW,
    updated_at: NOW,
    ...overrides,
  };
}

export function apiError(status: number, data: unknown): AxiosError {
  const response = { status, data, statusText: '', headers: {}, config: { headers: new AxiosHeaders() } } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, response);
}

export function renderApp(route = '/') {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
  return { user };
}
