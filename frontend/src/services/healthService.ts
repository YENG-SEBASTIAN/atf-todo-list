import { api } from './api';

export const healthService = {
  async ping(signal?: AbortSignal): Promise<void> {
    await api.get('/health/', { signal });
  },
};
