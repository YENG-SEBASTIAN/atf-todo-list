import axios from 'axios';

import { getCookie } from '../utils/cookies';

const CSRF_URL = '/auth/csrf/';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  headers: { 'Content-Type': 'application/json' },
  timeout: 90000,
});

api.interceptors.request.use(async (config) => {
  const method = (config.method ?? 'get').toUpperCase();
  if (!SAFE_METHODS.has(method) && config.url !== CSRF_URL && !getCookie('csrftoken')) {
    await api.get(CSRF_URL);
  }
  return config;
});

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error?.config?.url ?? '';
    if (error?.response?.status === 401 && !url.startsWith('/auth/')) {
      unauthorizedHandler?.();
    }
    return Promise.reject(error);
  },
);
