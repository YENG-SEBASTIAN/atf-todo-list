import type { ReactNode } from 'react';

import { cn } from '../../utils/cn';

type StatTone = 'teal' | 'amber' | 'navy' | 'success';

const TONES: Record<StatTone, { chip: string; glow: string }> = {
  teal: { chip: 'bg-teal-light text-teal-strong', glow: 'bg-teal-light' },
  amber: { chip: 'bg-amber-light text-amber-strong', glow: 'bg-amber-light' },
  navy: { chip: 'bg-navy-soft text-navy', glow: 'bg-navy-soft' },
  success: { chip: 'bg-success-light text-success', glow: 'bg-success-light' },
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone?: StatTone;
  hint?: string;
}

export default function StatCard({ label, value, icon, tone = 'teal', hint }: StatCardProps) {
  const styles = TONES[tone];
  return (
    <article className="relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-xs sm:flex-row sm:gap-4 sm:p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-card">
      <span className={cn('pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-60', styles.glow)} aria-hidden="true" />
      <span
        className={cn('relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-[22px]', styles.chip)}
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="relative min-w-0">
        <p className="text-sm font-medium text-muted">{label}</p>
        <p className="text-3xl leading-tight font-bold tracking-tight text-navy">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
    </article>
  );
}
