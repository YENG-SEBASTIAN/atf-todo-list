import { CheckCircle2, CircleDot, Layers, ListChecks } from 'lucide-react';

import { cn } from '../../utils/cn';

const POINTS = [
  'Open tasks sit at the top; finished ones move to a Completed section.',
  'Your dashboard totals every list: tasks, open, completed and lists.',
  'Deleting anything asks for confirmation first, so nothing disappears by accident.',
];

const STATS = [
  { label: 'Total tasks', value: '18', icon: ListChecks, tone: 'bg-navy-soft text-navy' },
  { label: 'Open', value: '9', icon: CircleDot, tone: 'bg-amber-light text-amber-strong' },
  { label: 'Completed', value: '9', icon: CheckCircle2, tone: 'bg-success-light text-success' },
  { label: 'Lists', value: '4', icon: Layers, tone: 'bg-teal-light text-teal-strong' },
];

export default function Spotlight() {
  return (
    <section aria-labelledby="spotlight-heading" className="py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <p className="text-sm font-bold tracking-widest text-teal-strong uppercase">Stay focused</p>
          <h2 id="spotlight-heading" className="text-3xl sm:text-4xl">
            See your progress, not just your to-dos
          </h2>
          <p className="text-lg text-muted">
            Counts come straight from your saved tasks, so the numbers you see are always the real ones.
          </p>
          <ul className="mt-2 flex flex-col gap-4">
            {POINTS.map((point) => (
              <li key={point} className="flex gap-3 text-[15px] text-ink">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-teal" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div aria-hidden="true" className="relative">
          <span className="pointer-events-none absolute inset-6 rounded-full bg-teal/15 blur-3xl" />
          <div className="relative grid grid-cols-2 gap-4">
            {STATS.map(({ label, value, icon: Icon, tone }, index) => (
              <div
                key={label}
                className={cn(
                  'rounded-3xl border border-line bg-surface p-6 shadow-card',
                  index % 2 === 1 && 'translate-y-6',
                )}
              >
                <span className={cn('inline-flex size-11 items-center justify-center rounded-xl', tone)}>
                  <Icon className="size-5" />
                </span>
                <p className="mt-4 text-sm font-medium text-muted">{label}</p>
                <p className="text-4xl font-bold tracking-tight text-navy">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
