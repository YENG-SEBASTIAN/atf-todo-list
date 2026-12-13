import { ArrowUpRight, CheckCircle2, CircleDot, ListTodo } from 'lucide-react';
import { Link } from 'react-router';

import type { TodoList } from '../../types';
import { getAccentClasses } from '../../utils/accent';
import { cn } from '../../utils/cn';
import { formatRelativeTime, toPercent } from '../../utils/format';
import ProgressBar from '../common/ProgressBar';

export default function ListCard({ list }: { list: TodoList }) {
  const accent = getAccentClasses(list.id);
  const completed = list.total_tasks - list.open_tasks;
  const progress = toPercent(completed, list.total_tasks);

  return (
    <Link
      to={`/lists/${list.id}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-xs',
        'transition duration-200 hover:-translate-y-1 hover:shadow-card',
        accent.hoverBorder,
      )}
    >
      <span className={cn('absolute inset-x-0 top-0 h-1', accent.solid)} aria-hidden="true" />

      <div className="mb-4 flex items-center justify-between">
        <span className={cn('inline-flex size-10 items-center justify-center rounded-xl', accent.soft, accent.text)} aria-hidden="true">
          <ListTodo className="size-5" />
        </span>
        <ArrowUpRight
          className={cn(
            'size-5 text-subtle transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
            accent.groupHoverText,
          )}
          aria-hidden="true"
        />
      </div>

      <h3 className="truncate text-lg">{list.name}</h3>
      <p className="text-xs text-muted">Updated {formatRelativeTime(list.updated_at)}</p>

      <div className="mt-4 mb-3 flex gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CircleDot className={cn('size-4', accent.text)} aria-hidden="true" />
          <strong className="text-ink">{list.open_tasks}</strong> open
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className={cn('size-4', accent.text)} aria-hidden="true" />
          <strong className="text-ink">{completed}</strong> done
        </span>
      </div>

      <div className="mt-auto flex items-center gap-3">
        <ProgressBar value={progress} label={`${list.name} progress`} fillClassName={accent.solid} className="flex-1" />
        <span className={cn('min-w-9 text-right text-xs font-bold', accent.text)}>{progress}%</span>
      </div>
    </Link>
  );
}
