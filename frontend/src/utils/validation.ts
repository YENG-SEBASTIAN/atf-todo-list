import type { LoginPayload, RegisterPayload } from '../types';

export const LIMITS = {
  username: 150,
  passwordMin: 8,
  listName: 120,
  taskText: 500,
} as const;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[\w.@+-]+$/;

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}

export function validateLogin(values: LoginPayload): FieldErrors<LoginPayload> {
  const errors: FieldErrors<LoginPayload> = {};
  if (!values.identifier.trim()) errors.identifier = 'Enter your username or email.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegister(values: RegisterPayload): FieldErrors<RegisterPayload> {
  const errors: FieldErrors<RegisterPayload> = {};
  const username = values.username.trim();

  if (!username) {
    errors.username = 'Choose a username.';
  } else if (username.length > LIMITS.username) {
    errors.username = `Username must be ${LIMITS.username} characters or fewer.`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = 'Use letters, numbers and @ . + - _ only.';
  }

  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Create a password.';
  } else if (values.password.length < LIMITS.passwordMin) {
    errors.password = `Password must be at least ${LIMITS.passwordMin} characters.`;
  }

  if (!values.password_confirm) {
    errors.password_confirm = 'Confirm your password.';
  } else if (values.password && values.password !== values.password_confirm) {
    errors.password_confirm = 'Passwords do not match.';
  }

  return errors;
}

function validateText(value: string, label: string, max: number): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} can't be empty.`;
  if (trimmed.length > max) return `${label} must be ${max} characters or fewer.`;
  return undefined;
}

export const validateListName = (value: string) => validateText(value, 'List name', LIMITS.listName);
export const validateTaskText = (value: string) => validateText(value, 'Task', LIMITS.taskText);
