import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerGhost' | 'navy' | 'onDark';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-teal text-navy shadow-teal hover:bg-teal-hover',
  secondary: 'border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:bg-canvas',
  ghost: 'bg-transparent text-muted hover:bg-navy-soft hover:text-ink',
  danger: 'bg-danger text-white hover:bg-danger-hover',
  dangerGhost: 'bg-transparent text-danger hover:bg-danger-light',
  navy: 'bg-navy text-white hover:bg-navy-700',
  onDark: 'border-white/20 bg-white/5 text-white hover:bg-white/10',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 rounded-lg px-3 text-sm',
  md: 'min-h-11 rounded-xl px-4 text-sm',
  lg: 'min-h-12 rounded-xl px-6 text-base',
};

export function getButtonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}) {
  return cn(
    'inline-flex items-center justify-center gap-2 border border-transparent font-semibold leading-none whitespace-nowrap',
    'transition active:translate-y-px disabled:pointer-events-none disabled:opacity-60',
    '[&_svg]:size-[1.1em]',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  );
}
