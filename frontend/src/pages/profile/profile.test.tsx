import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '../../services/authService';
import { listService } from '../../services/listService';
import { apiError, renderApp, testUser } from '../../test/helpers';
import type { Profile } from '../../types';

vi.mock('../../services/authService');
vi.mock('../../services/listService');

const profile: Profile = {
  ...testUser,
  created_at: '2026-01-15T10:00:00Z',
  last_login: new Date().toISOString(),
  stats: { lists: 2, total_tasks: 8, completed_tasks: 6, open_tasks: 2 },
};

beforeEach(() => {
  vi.mocked(authService.me).mockResolvedValue(testUser);
  vi.mocked(listService.getAll).mockResolvedValue([]);
});

describe('ProfilePage', () => {
  it('shows the user’s details and statistics from the server', async () => {
    vi.mocked(authService.profile).mockResolvedValue(profile);
    renderApp('/profile');

    expect(await screen.findByRole('heading', { level: 1, name: 'ama' })).toBeInTheDocument();
    const details = screen.getByRole('region', { name: /account details/i });
    expect(within(details).getByText('ama@example.com')).toBeInTheDocument();
    expect(within(details).getByText(/15 January 2026|January 15, 2026/)).toBeInTheDocument();
    expect(within(details).getByText('just now')).toBeInTheDocument();

    const stats = screen.getByRole('region', { name: /profile statistics/i });
    expect(within(stats).getByText('Lists').nextSibling).toHaveTextContent('2');
    expect(within(stats).getByText('Total tasks').nextSibling).toHaveTextContent('8');
    expect(within(stats).getByText('Completed').nextSibling).toHaveTextContent('6');
    expect(within(stats).getByText('Open tasks').nextSibling).toHaveTextContent('2');
    expect(screen.getByRole('progressbar', { name: /tasks completed/i })).toHaveAttribute('aria-valuenow', '75');
  });

  it('shows an error with a retry that reloads the profile', async () => {
    vi.mocked(authService.profile).mockRejectedValueOnce(apiError(500, { detail: 'Server unavailable.' })).mockResolvedValue(profile);
    const { user } = renderApp('/profile');

    expect(await screen.findByText('Server unavailable.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /retry/i }));

    expect(await screen.findByRole('heading', { level: 1, name: 'ama' })).toBeInTheDocument();
    expect(authService.profile).toHaveBeenCalledTimes(2);
  });

  it('is reachable from the sidebar', async () => {
    vi.mocked(authService.profile).mockResolvedValue(profile);
    const { user } = renderApp('/dashboard');

    await user.click(await screen.findByRole('link', { name: 'Profile' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'ama' })).toBeInTheDocument();
  });
});
