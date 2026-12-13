import { LockKeyhole, LogIn, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import TextField from '../../components/common/TextField';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import type { LoginPayload } from '../../types';
import { parseApiError } from '../../utils/apiError';
import { hasErrors, validateLogin, type FieldErrors } from '../../utils/validation';

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const { login } = useAuth();
  const [values, setValues] = useState<LoginPayload>({ identifier: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<LoginPayload>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setSubmitting] = useState(false);

  function update(field: keyof LoginPayload, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateLogin(values);
    setErrors(validationErrors);
    setFormError(undefined);
    if (hasErrors(validationErrors)) return;

    setSubmitting(true);
    try {
      await login({ identifier: values.identifier.trim(), password: values.password });
    } catch (err) {
      const parsed = parseApiError(err, 'We couldn’t sign you in. Please try again.');
      setErrors(parsed.fieldErrors as FieldErrors<LoginPayload>);
      setFormError(parsed.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-8 flex flex-col gap-2">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-teal-light text-teal-strong">
          <LogIn className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl">Welcome back</h1>
        <p className="text-sm text-muted">Sign in to ATF TaskFlow to pick up where you left off.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="Username or email"
          name="identifier"
          autoComplete="username"
          placeholder="you@example.com"
          leftIcon={<UserRound />}
          value={values.identifier}
          onChange={(event) => update('identifier', event.target.value)}
          error={errors.identifier}
          autoFocus
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          leftIcon={<LockKeyhole />}
          value={values.password}
          onChange={(event) => update('password', event.target.value)}
          error={errors.password}
        />
        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting} className="mt-1">
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        New to ATF TaskFlow?{' '}
        <Link to="/register" className="font-semibold text-teal-strong hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
