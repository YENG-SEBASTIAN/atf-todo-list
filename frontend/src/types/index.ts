export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface User extends BaseEntity {
  username: string;
  email: string;
}

export interface ProfileStats {
  lists: number;
  total_tasks: number;
  completed_tasks: number;
  open_tasks: number;
}

export interface Profile extends User {
  last_login: string | null;
  stats: ProfileStats;
}

export interface TodoList extends BaseEntity {
  name: string;
  total_tasks: number;
  open_tasks: number;
}

export interface TodoItem extends BaseEntity {
  todo_list: string;
  text: string;
  is_completed: boolean;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
}

export type TaskUpdatePayload = Partial<Pick<TodoItem, 'text' | 'is_completed'>>;

export type LoadStatus = 'loading' | 'success' | 'error';

export type Accent = 'teal' | 'amber' | 'navy';
