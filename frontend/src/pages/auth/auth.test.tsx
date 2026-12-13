import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authService } from '../../services/authService';
import { listService } from '../../services/listService';
import { apiError, renderApp, testUser } from '../../test/helpers';

vi.mock('../../services/authService');
vi.mock('../../services/listService');

beforeEach(() => {
  vi.mocked(authService.me).mockRejectedValue(apiError(401, {}));
  vi.mocked(listService.getAll).mockResolvedValue([]);
});

describe('LoginPage', () => {
  it('shows validation errors for empty fields without calling the API', async () => {
    const { user } = renderApp('/login');
    await user.click(await screen.findByRole('button', { name: /sign in/i }));

    expect(screen.getByText(/enter your username or email/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your password/i)).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('shows the server error for incorrect credentials', async () => {
    vi.mocked(authService.login).mockRejectedValue(
      apiError(400, { non_field_errors: ['Invalid username/email or password.'] }),
    );
    const { user } = renderApp('/login');

    await user.type(await screen.findByLabelText(/username or email/i), 'ama');
    await user.type(screen.getByLabelText(/^password$/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid username\/email or password/i);
  });

  it('signs in and opens the dashboard', async () => {
    vi.mocked(authService.login).mockResolvedValue(testUser);
    const { user } = renderApp('/login');

    await user.type(await screen.findByLabelText(/username or email/i), '  ama  ');
    await user.type(screen.getByLabelText(/^password$/i), 'S3cure-pass!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(authService.login).toHaveBeenCalledWith({ identifier: 'ama', password: 'S3cure-pass!' });
    expect(await screen.findByText(/overview of your lists/i)).toBeInTheDocument();
  });
});

describe('RegisterPage', () => {
  it('validates required fields and matching passwords', async () => {
    const { user } = renderApp('/register');

    await user.click(await screen.findByRole('button', { name: /create account/i }));
    expect(screen.getByText(/choose a username/i)).toBeInTheDocument();
    expect(screen.getByText(/enter your email address/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^password$/i), 'S3cure-pass!');
    await user.type(screen.getByLabelText(/confirm password/i), 'different');
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
    expect(authService.register).not.toHaveBeenCalled();
  });

  it('shows a duplicate-username error from the server on the field', async () => {
    vi.mocked(authService.register).mockRejectedValue(
      apiError(400, { username: ['A user with that username already exists.'] }),
    );
    const { user } = renderApp('/register');

    await user.type(await screen.findByLabelText(/^username$/i), 'ama');
    await user.type(screen.getByLabelText(/^email$/i), 'ama@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'S3cure-pass!');
    await user.type(screen.getByLabelText(/confirm password/i), 'S3cure-pass!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^username$/i)).toHaveAttribute('aria-invalid', 'true');
  });
});
