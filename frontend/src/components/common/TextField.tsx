import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type ComponentProps, type ReactNode } from 'react';

import { cn } from '../../utils/cn';
import FieldError from './FieldError';

interface TextFieldProps extends Omit<ComponentProps<'input'>, 'size'> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  hideLabel?: boolean;
}

export default function TextField({
  label,
  error,
  hint,
  leftIcon,
  hideLabel = false,
  id,
  type = 'text',
  className,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const [isPasswordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={inputId} className={cn('text-sm font-semibold text-ink', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div
        className={cn(
          'group flex min-h-12 items-center rounded-xl border-[1.5px] bg-surface transition focus-within:ring-4',
          error
            ? 'border-danger focus-within:ring-danger/15'
            : 'border-line hover:border-line-strong focus-within:border-teal focus-within:ring-teal/25',
        )}
      >
        {leftIcon && (
          <span
            className="inline-flex pl-3.5 text-subtle transition group-focus-within:text-teal-strong [&_svg]:size-[18px]"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          type={isPassword && isPasswordVisible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base placeholder:text-subtle focus:outline-none focus-visible:outline-none"
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={isPasswordVisible}
            className="mr-1 inline-flex size-10 items-center justify-center rounded-lg text-muted transition hover:text-navy [&_svg]:size-[18px]"
          >
            {isPasswordVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        )}
      </div>
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : (
        hint && (
          <p id={hintId} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
