import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: 'teal' | 'amber';
  compact?: boolean;
}

export default function EmptyState({ icon, title, description, action, tone = 'teal', compact = false }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2 text-center', compact ? 'px-4 py-8' : 'px-6 py-12')}>
      <span
        aria-hidden="true"
        className={cn(
          'relative mb-2 inline-flex size-16 -rotate-6 items-center justify-center rounded-2xl [&_svg]:size-7 [&_svg]:rotate-6',
          tone === 'teal' ? 'bg-teal-light text-teal-strong' : 'bg-amber-light text-amber-strong',
        )}
      >
        <span className="absolute -inset-1.5 rounded-[22px] border-2 border-dashed border-current opacity-25" />
        {icon}
      </span>
      <h3 className="text-lg">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
