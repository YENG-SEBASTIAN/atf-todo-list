import type { LoginPayload, Profile, RegisterPayload, User } from '../types';
import { api } from './api';

export const authService = {
  async me(): Promise<User> {
    const { data } = await api.get<User>('/auth/me/');
    return data;
  },

  async profile(): Promise<Profile> {
    const { data } = await api.get<Profile>('/auth/profile/');
    return data;
  },

  async login(payload: LoginPayload): Promise<User> {
    const { data } = await api.post<User>('/auth/login/', payload);
    return data;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const { data } = await api.post<User>('/auth/register/', payload);
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout/');
  },
};
