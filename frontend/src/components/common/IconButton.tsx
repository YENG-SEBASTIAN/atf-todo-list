import type { ComponentProps } from 'react';

import { cn } from '../../utils/cn';

interface IconButtonProps extends ComponentProps<'button'> {
  'aria-label': string;
  variant?: 'ghost' | 'danger' | 'onDark';
  size?: 'sm' | 'md';
}

const VARIANTS = {
  ghost: 'text-muted enabled:hover:bg-navy-soft enabled:hover:text-navy',
  danger: 'text-muted enabled:hover:bg-danger-light enabled:hover:text-danger',
  onDark: 'text-white/70 enabled:hover:bg-white/10 enabled:hover:text-white',
};

const SIZES = {
  sm: 'size-8 rounded-lg [&_svg]:size-4',
  md: 'size-10 rounded-xl [&_svg]:size-5',
};

export default function IconButton({
  variant = 'ghost',
  size = 'md',
  type = 'button',
  className,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      title={rest['aria-label']}
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-transparent transition disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
