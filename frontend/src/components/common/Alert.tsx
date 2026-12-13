import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';

interface AlertProps {
  variant?: 'error' | 'success' | 'info';
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

const ICONS = { error: AlertTriangle, success: CheckCircle2, info: Info };

const VARIANTS = {
  error: 'border-danger/20 bg-danger-light text-danger-text',
  success: 'border-success/20 bg-success-light text-success-text',
  info: 'border-teal/25 bg-teal-soft text-teal-strong',
};

export default function Alert({ variant = 'error', title, children, action, className }: AlertProps) {
  const Icon = ICONS[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl border px-4 py-3 text-sm', VARIANTS[variant], className)}
    >
      <Icon className="mt-px size-[18px] shrink-0" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}
