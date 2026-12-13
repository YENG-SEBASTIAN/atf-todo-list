import { Check, CheckCircle2 } from 'lucide-react';

import { cn } from '../../utils/cn';

const LISTS = [
  { name: 'Product launch', count: 3, dot: 'bg-amber', active: true },
  { name: 'Groceries', count: 2, dot: 'bg-teal', active: false },
  { name: 'Reading list', count: 0, dot: 'bg-navy-soft', active: false },
];

const TASKS = [
  { text: 'Finalise launch announcement', done: false },
  { text: 'Review analytics with the data team', done: false },
  { text: 'Book venue for demo day', done: false },
  { text: 'Draft the project brief', done: true },
  { text: 'Collect feedback from beta users', done: true },
];

export default function AppPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-xl select-none">
      <div className="rotate-1 rounded-[28px] bg-navy p-2 shadow-2xl shadow-navy/30 transition duration-500 hover:rotate-0">
        <div className="flex overflow-hidden rounded-[22px] bg-canvas">
          <div className="hidden w-44 shrink-0 flex-col gap-1.5 bg-navy px-3 py-4 sm:flex">
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className="flex size-6 items-center justify-center rounded-md bg-teal">
                <Check className="size-3.5 text-navy" strokeWidth={3} />
              </span>
              <span className="text-xs font-extrabold text-white">TaskFlow</span>
            </div>
            <span className="px-1 text-[9px] font-semibold tracking-widest text-white/40 uppercase">My lists</span>
            {LISTS.map((list) => (
              <div
                key={list.name}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px]',
                  list.active ? 'bg-teal/15 text-white' : 'text-white/60',
                )}
              >
                <span className={cn('size-1.5 rounded-full', list.dot)} />
                <span className="flex-1 truncate">{list.name}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 text-[9px] font-semibold',
                    list.active ? 'bg-teal text-navy' : 'bg-white/10',
                  )}
                >
                  {list.count}
                </span>
              </div>
            ))}
          </div>

          <div className="flex-1 p-4 sm:p-5">
            <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-3">
              <span className="absolute inset-x-0 top-0 h-1 bg-amber" />
              <p className="text-sm font-bold text-navy">Product launch</p>
              <div className="mt-1.5 flex gap-1.5">
                <span className="rounded-full bg-amber-light px-2 py-0.5 text-[9px] font-semibold text-amber-strong">3 open</span>
                <span className="rounded-full bg-success-light px-2 py-0.5 text-[9px] font-semibold text-success-text">2 done</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-navy-soft">
                <span className="block h-full w-2/5 rounded-full bg-amber" />
              </div>
            </div>

            <ul className="mt-3 flex flex-col gap-1.5">
              {TASKS.map((task) => (
                <li
                  key={task.text}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px]',
                    task.done ? 'border-line/70 bg-canvas text-muted line-through' : 'border-line bg-surface text-ink',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-3.5 shrink-0 items-center justify-center rounded-full border-[1.5px]',
                      task.done ? 'border-teal bg-teal' : 'border-line-strong',
                    )}
                  >
                    {task.done && <Check className="size-2 text-navy" strokeWidth={4} />}
                  </span>
                  <span className="truncate">{task.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="absolute -top-6 -right-2 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-xl sm:-right-8">
        <span className="relative flex size-11 items-center justify-center rounded-full bg-[conic-gradient(var(--color-teal)_75%,var(--color-navy-soft)_0)]">
          <span className="flex size-8 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-navy">75%</span>
        </span>
        <div>
          <p className="text-xs font-bold text-navy">This week</p>
          <p className="text-[10px] text-muted">9 of 12 done</p>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-2 flex items-center gap-2.5 rounded-xl bg-navy py-2.5 pr-4 pl-3 text-white shadow-xl sm:-left-8">
        <span className="absolute inset-y-0 left-0 w-1 rounded-l-xl bg-teal" />
        <CheckCircle2 className="size-5 text-teal" />
        <div>
          <p className="text-xs font-semibold">Task completed</p>
          <p className="text-[10px] text-white/65">Nice work — 2 left today</p>
        </div>
      </div>
    </div>
  );
}
