import { describe, expect, it } from 'vitest';

import { apiError, makeList, makeTask } from '../test/helpers';
import { parseApiError } from './apiError';
import { getInitials, pluralize, toPercent } from './format';
import { computeStats, sortTasks } from './stats';
import { hasErrors, validateListName, validateLogin, validateRegister, validateTaskText } from './validation';

describe('validation', () => {
  it('rejects empty login fields', () => {
    const errors = validateLogin({ identifier: '  ', password: '' });
    expect(errors.identifier).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  it('accepts a complete registration', () => {
    const errors = validateRegister({
      username: 'ama',
      email: 'ama@example.com',
      password: 'S3cure-pass!',
      password_confirm: 'S3cure-pass!',
    });
    expect(hasErrors(errors)).toBe(false);
  });

  it('flags invalid email, short password and mismatched confirmation', () => {
    const errors = validateRegister({ username: 'ama', email: 'not-an-email', password: 'short', password_confirm: 'other' });
    expect(errors.email).toMatch(/valid email/i);
    expect(errors.password).toMatch(/at least 8/i);
    expect(errors.password_confirm).toMatch(/do not match/i);
  });

  it('rejects blank list names and task text', () => {
    expect(validateListName('   ')).toBeDefined();
    expect(validateTaskText('')).toBeDefined();
    expect(validateTaskText('Buy milk')).toBeUndefined();
  });
});

describe('parseApiError', () => {
  it('separates field errors from the general message', () => {
    const parsed = parseApiError(apiError(400, { username: ['A user with that username already exists.'] }));
    expect(parsed.fieldErrors.username).toMatch(/already exists/);
    expect(parsed.message).toMatch(/highlighted fields/);
  });

  it('uses detail / non_field_errors as the message', () => {
    expect(parseApiError(apiError(400, { non_field_errors: ['Invalid credentials.'] })).message).toBe('Invalid credentials.');
    expect(parseApiError(apiError(403, { detail: 'Forbidden.' })).message).toBe('Forbidden.');
  });

  it('never exposes server internals for 5xx errors', () => {
    expect(parseApiError(apiError(500, '<html>Traceback…</html>')).message).toMatch(/server ran into a problem/i);
  });
});

describe('stats', () => {
  it('derives dashboard totals from list counts', () => {
    const stats = computeStats([
      makeList({ id: 'a', total_tasks: 4, open_tasks: 1 }),
      makeList({ id: 'b', total_tasks: 2, open_tasks: 2 }),
    ]);
    expect(stats).toEqual({ totalTasks: 6, openTasks: 3, completedTasks: 3, listCount: 2, completionRate: 50 });
  });

  it('orders outstanding tasks before completed ones', () => {
    const done = makeTask({ id: 'done', is_completed: true, created_at: '2026-01-01T00:00:00Z' });
    const open = makeTask({ id: 'open', created_at: '2026-01-02T00:00:00Z' });
    expect(sortTasks([done, open]).map((task) => task.id)).toEqual(['open', 'done']);
  });
});

describe('format', () => {
  it('formats helpers', () => {
    expect(getInitials('ama_mensah')).toBe('AM');
    expect(getInitials('kofi')).toBe('KO');
    expect(pluralize(1, 'task')).toBe('1 task');
    expect(pluralize(3, 'task')).toBe('3 tasks');
    expect(toPercent(1, 0)).toBe(0);
  });
});
