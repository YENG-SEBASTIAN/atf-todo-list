import { cn } from '../../utils/cn';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'md' | 'lg';
  className?: string;
}

export default function Logo({ variant = 'dark', size = 'md', className }: LogoProps) {
  const isLarge = size === 'lg';
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex items-center justify-center bg-teal shadow-teal',
          isLarge ? 'size-11 rounded-[13px]' : 'size-9 rounded-[11px]',
        )}
      >
        <span
          className={cn(
            'absolute -top-[3px] -right-[3px] size-[11px] rounded-full border-2 bg-amber',
            variant === 'light' ? 'border-navy' : 'border-canvas',
          )}
        />
        <svg viewBox="0 0 32 32" className={cn('stroke-navy', isLarge ? 'size-7' : 'size-6')}>
          <path d="M9 16.5l4.5 4.5L23 11.5" fill="none" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-[1.05]">
        <span
          className={cn(
            'text-[0.65rem] font-bold tracking-[0.18em]',
            variant === 'light' ? 'text-amber' : 'text-amber-strong',
          )}
        >
          ATF
        </span>
        <span
          className={cn(
            'font-extrabold tracking-tight',
            isLarge ? 'text-xl' : 'text-lg',
            variant === 'light' ? 'text-white' : 'text-navy',
          )}
        >
          TaskFlow
        </span>
      </span>
    </span>
  );
}
