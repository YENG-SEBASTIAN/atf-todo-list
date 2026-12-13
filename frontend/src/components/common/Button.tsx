import type { ComponentProps, ReactNode } from 'react';

import { getButtonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles';
import Spinner from './Spinner';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  fullWidth?: boolean;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  fullWidth = false,
  type = 'button',
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {isLoading ? (
        <Spinner size="sm" label="Working" />
      ) : (
        leftIcon && <span className="inline-flex" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
    </button>
  );
}
