import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '../services/authService';
import { listService } from '../services/listService';
import { apiError, renderApp, testUser } from '../test/helpers';

vi.mock('../services/authService');
vi.mock('../services/listService');

describe('route protection', () => {
  beforeEach(() => {
    vi.mocked(listService.getAll).mockResolvedValue([]);
  });

  it('redirects signed-out users from the dashboard to the login page', async () => {
    vi.mocked(authService.me).mockRejectedValue(apiError(401, { detail: 'Not authenticated.' }));
    renderApp('/dashboard');
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(listService.getAll).not.toHaveBeenCalled();
  });

  it('redirects signed-out users away from list pages too', async () => {
    vi.mocked(authService.me).mockRejectedValue(apiError(401, {}));
    renderApp('/lists/some-id');
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('sends signed-in users from /login to the dashboard', async () => {
    vi.mocked(authService.me).mockResolvedValue(testUser);
    renderApp('/login');
    expect(await screen.findByRole('heading', { name: /ama/i, level: 1 })).toBeInTheDocument();
  });

  it('sends unknown paths to the landing page', async () => {
    vi.mocked(authService.me).mockRejectedValue(apiError(401, {}));
    renderApp('/does-not-exist');
    expect(await screen.findByRole('heading', { name: /organise your day/i, level: 1 })).toBeInTheDocument();
  });
});
