import { CheckCircle2, CircleDot, ListTodo, MonitorSmartphone, ShieldCheck, Zap } from 'lucide-react';

import { cn } from '../../utils/cn';
import SectionHeading from './SectionHeading';

const FEATURES = [
  {
    icon: ListTodo,
    title: 'Personal lists',
    text: 'Group tasks into as many lists as you need: work, groceries, side projects, this week.',
    tone: 'bg-teal-light text-teal-strong',
  },
  {
    icon: CircleDot,
    title: 'Always know what’s left',
    text: 'Every list shows how many tasks are still open, so you can see what needs doing at a glance.',
    tone: 'bg-amber-light text-amber-strong',
  },
  {
    icon: Zap,
    title: 'Add and edit in seconds',
    text: 'Type a task and press Enter. Fix a typo inline without ever leaving the list.',
    tone: 'bg-navy-soft text-navy',
  },
  {
    icon: CheckCircle2,
    title: 'Complete — or reopen',
    text: 'Tick a task off and it moves to Completed. Changed your mind? Reopen it with one click.',
    tone: 'bg-success-light text-success',
  },
  {
    icon: MonitorSmartphone,
    title: 'The same on every device',
    text: 'Your lists are saved to your account, not your browser, so they follow you from laptop to phone.',
    tone: 'bg-teal-light text-teal-strong',
  },
  {
    icon: ShieldCheck,
    title: 'Private and secure',
    text: 'Passwords are securely hashed, and your lists and tasks are only ever visible to you.',
    tone: 'bg-amber-light text-amber-strong',
  },
];

export default function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 bg-surface py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          id="features-heading"
          eyebrow="Features"
          title="Everything you need to get things done"
          description="No clutter, no learning curve: just your lists, your tasks and a clear view of your progress."
        />

        <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text, tone }) => (
            <li
              key={title}
              className="group rounded-3xl border border-line bg-canvas p-7 transition duration-300 hover:-translate-y-1 hover:border-teal/40 hover:bg-surface hover:shadow-card"
            >
              <span
                className={cn(
                  'inline-flex size-12 items-center justify-center rounded-2xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110',
                  tone,
                )}
              >
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg">{title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
