import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { authService } from '../../services/authService';
import { listService } from '../../services/listService';
import { apiError, renderApp, testUser } from '../../test/helpers';

vi.mock('../../services/authService');
vi.mock('../../services/listService');

describe('LandingPage', () => {
  it('introduces the app to signed-out visitors', async () => {
    vi.mocked(authService.me).mockRejectedValue(apiError(401, {}));
    renderApp('/');

    expect(await screen.findByRole('heading', { name: /organise your day, one list at a time/i, level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /everything you need to get things done/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /three steps/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /questions, answered/i })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /get started free/i })).toHaveAttribute('href', '/register');
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('link', { name: /open dashboard/i })).not.toBeInTheDocument();
  });

  it('offers signed-in users a way back to their dashboard', async () => {
    vi.mocked(authService.me).mockResolvedValue(testUser);
    vi.mocked(listService.getAll).mockResolvedValue([]);
    renderApp('/');

    expect(await screen.findByRole('link', { name: /open dashboard/i })).toHaveAttribute('href', '/dashboard');
    expect(screen.queryByRole('link', { name: /get started free/i })).not.toBeInTheDocument();
  });

  it('takes visitors to registration from the main call to action', async () => {
    vi.mocked(authService.me).mockRejectedValue(apiError(401, {}));
    const { user } = renderApp('/');

    await user.click(await screen.findByRole('link', { name: /get started free/i }));
    expect(await screen.findByRole('heading', { name: /create your account/i })).toBeInTheDocument();
  });
});
