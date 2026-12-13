import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';

export type BadgeTone = 'neutral' | 'teal' | 'amber' | 'success' | 'onDark';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-navy-soft text-navy-600',
  teal: 'bg-teal-light text-teal-strong',
  amber: 'bg-amber-light text-amber-strong',
  success: 'bg-success-light text-success-text',
  onDark: 'bg-white/10 text-white/85',
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function Badge({ tone = 'neutral', icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5',
        TONES[tone],
        className,
      )}
    >
      {icon && <span className="inline-flex" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}
