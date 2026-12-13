import { AtSign, LockKeyhole, Sparkles, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import TextField from '../../components/common/TextField';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useToast } from '../../hooks/useToast';
import type { RegisterPayload } from '../../types';
import { parseApiError } from '../../utils/apiError';
import { hasErrors, LIMITS, validateRegister, type FieldErrors } from '../../utils/validation';

const EMPTY: RegisterPayload = { username: '', email: '', password: '', password_confirm: '' };

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const { showToast } = useToast();
  const [values, setValues] = useState<RegisterPayload>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors<RegisterPayload>>({});
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setSubmitting] = useState(false);

  function update(field: keyof RegisterPayload, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateRegister(values);
    setErrors(validationErrors);
    setFormError(undefined);
    if (hasErrors(validationErrors)) return;

    setSubmitting(true);
    try {
      const user = await register({ ...values, username: values.username.trim(), email: values.email.trim() });
      showToast({ type: 'success', title: `Welcome, ${user.username}!`, message: 'Your account is ready. Create your first list.' });
    } catch (err) {
      const parsed = parseApiError(err, 'We couldn’t create your account. Please try again.');
      setErrors(parsed.fieldErrors as FieldErrors<RegisterPayload>);
      setFormError(parsed.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-8 flex flex-col gap-2">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-amber-light text-amber-strong">
          <Sparkles className="size-6" aria-hidden="true" />
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl">Create your account</h1>
        <p className="text-sm text-muted">Start organising your tasks with ATF TaskFlow. It’s free.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="Username"
          name="username"
          autoComplete="username"
          placeholder="e.g. ama_mensah"
          leftIcon={<UserRound />}
          value={values.username}
          onChange={(event) => update('username', event.target.value)}
          error={errors.username}
          maxLength={LIMITS.username}
          autoFocus
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<AtSign />}
          value={values.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          leftIcon={<LockKeyhole />}
          hint={`At least ${LIMITS.passwordMin} characters.`}
          value={values.password}
          onChange={(event) => update('password', event.target.value)}
          error={errors.password}
        />
        <TextField
          label="Confirm password"
          name="password_confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          leftIcon={<LockKeyhole />}
          value={values.password_confirm}
          onChange={(event) => update('password_confirm', event.target.value)}
          error={errors.password_confirm}
        />
        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting} className="mt-1">
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-teal-strong hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
