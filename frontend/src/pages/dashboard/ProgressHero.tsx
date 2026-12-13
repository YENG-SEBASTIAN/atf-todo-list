import { Flame, Sparkles, Trophy } from 'lucide-react';

import Badge from '../../components/common/Badge';
import ProgressRing from '../../components/common/ProgressRing';
import type { TaskStats } from '../../utils/stats';
import { pluralize } from '../../utils/format';

function getHeadline(stats: TaskStats, listsWithOpenTasks: number) {
  if (stats.totalTasks === 0) return { icon: Sparkles, text: 'Let’s get your first task down.' };
  if (stats.openTasks === 0) return { icon: Trophy, text: 'All caught up — nice work!' };
  return {
    icon: Flame,
    text: `You have ${pluralize(stats.openTasks, 'open task')} across ${pluralize(listsWithOpenTasks, 'list')}.`,
  };
}

export default function ProgressHero({ stats, listsWithOpenTasks }: { stats: TaskStats; listsWithOpenTasks: number }) {
  const headline = getHeadline(stats, listsWithOpenTasks);
  const Icon = headline.icon;

  return (
    <section
      aria-label="Your progress"
      className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-xl shadow-navy/20 sm:p-8"
    >
      <span className="pointer-events-none absolute -top-20 -left-10 size-72 rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-16 -bottom-24 size-72 rounded-full bg-amber/20 blur-3xl" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:20px_20px]"
      />

      <div className="relative flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-lg flex-col gap-3">
          <Badge tone="onDark" icon={<Icon />} className="self-start">
            Your progress
          </Badge>
          <h2 className="text-2xl leading-snug text-white sm:text-[1.75rem]">{headline.text}</h2>
          <p className="text-sm text-white/70">
            {stats.totalTasks === 0
              ? 'Create a list, add a few tasks and watch this ring fill up.'
              : `${stats.completedTasks} of ${pluralize(stats.totalTasks, 'task')} completed.`}
          </p>
        </div>
        <ProgressRing value={stats.completionRate} label="Tasks completed" />
      </div>
    </section>
  );
}
