import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';

import { getButtonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export default function ButtonLink({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={getButtonClasses({ variant, size, fullWidth, className })} {...rest}>
      {leftIcon && <span className="inline-flex" aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex" aria-hidden="true">{rightIcon}</span>}
    </Link>
  );
}
