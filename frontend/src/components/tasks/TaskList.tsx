import { ClipboardList, PartyPopper } from 'lucide-react';
import type { ReactNode } from 'react';

import type { TodoItem } from '../../types';
import Badge from '../common/Badge';
import EmptyState from '../common/EmptyState';
import TaskItem from './TaskItem';

interface TaskListProps {
  tasks: TodoItem[];
  onToggle: (task: TodoItem) => Promise<void>;
  onSave: (task: TodoItem, text: string) => Promise<void>;
  onRequestDelete: (task: TodoItem) => void;
}

function Section({ title, count, tone, children }: { title: string; count: number; tone: 'amber' | 'success'; children: ReactNode }) {
  const headingId = `tasks-${title.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <h2 id={headingId} className="text-xs font-bold tracking-wider text-muted uppercase">
          {title}
        </h2>
        <Badge tone={tone}>{count}</Badge>
      </div>
      {children}
    </section>
  );
}

export default function TaskList({ tasks, onToggle, onSave, onRequestDelete }: TaskListProps) {
  const openTasks = tasks.filter((task) => !task.is_completed);
  const completedTasks = tasks.filter((task) => task.is_completed);
  const itemProps = { onToggle, onSave, onRequestDelete };

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList />}
        title="No tasks yet"
        description="Add your first task above and it will show up here."
        compact
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Section title="To do" count={openTasks.length} tone="amber">
        {openTasks.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {openTasks.map((task) => (
              <TaskItem key={task.id} task={task} {...itemProps} />
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 rounded-2xl border border-dashed border-teal/40 bg-teal-soft px-4 py-3 text-sm font-medium text-teal-strong">
            <PartyPopper className="size-4" aria-hidden="true" />
            Everything in this list is done. Nice work!
          </p>
        )}
      </Section>

      {completedTasks.length > 0 && (
        <Section title="Completed" count={completedTasks.length} tone="success">
          <ul className="flex flex-col gap-2">
            {completedTasks.map((task) => (
              <TaskItem key={task.id} task={task} {...itemProps} />
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
