import { Check, CheckCircle2, Layers, MonitorSmartphone, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import Logo from '../common/Logo';

const FEATURES = [
  { icon: Layers, text: 'Organise tasks into personal lists' },
  { icon: CheckCircle2, text: 'See what’s open and what’s done at a glance' },
  { icon: MonitorSmartphone, text: 'Pick up where you left off on any device' },
  { icon: ShieldCheck, text: 'Your lists are private to your account' },
];

function PreviewCard() {
  const rows = [
    { text: 'Draft the project brief', done: true },
    { text: 'Review pull requests', done: false },
    { text: 'Book venue for demo day', done: false },
  ];
  return (
    <div aria-hidden="true" className="relative w-full max-w-sm rotate-[-2deg] rounded-2xl bg-white p-5 text-ink shadow-2xl shadow-black/30">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-teal" />
          <span className="text-sm font-bold text-navy">This week</span>
        </div>
        <span className="rounded-full bg-amber-light px-2.5 py-0.5 text-xs font-semibold text-amber-strong">2 open</span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.text} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
            <span
              className={
                row.done
                  ? 'flex size-5 items-center justify-center rounded-full bg-teal text-navy'
                  : 'size-5 rounded-full border-2 border-line-strong'
              }
            >
              {row.done && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span className={row.done ? 'text-sm text-muted line-through' : 'text-sm'}>{row.text}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-navy-soft">
        <span className="block h-full w-1/3 rounded-full bg-teal" />
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex xl:p-16">
        <span className="pointer-events-none absolute -top-32 -left-24 size-[28rem] rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-32 -bottom-32 size-[26rem] rounded-full bg-amber/20 blur-3xl" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:22px_22px]"
        />

        <Link to="/" aria-label="ATF TaskFlow home" className="relative self-start rounded-xl">
          <Logo variant="light" size="lg" />
        </Link>

        <div className="relative flex flex-col gap-10">
          <div className="flex flex-col gap-4">
            <h1 className="max-w-md text-4xl leading-tight text-white xl:text-5xl">
              Organise your day, <span className="text-teal">one list</span> at a <span className="text-amber">time</span>.
            </h1>
            <p className="max-w-md text-base text-white/70">
              A calm, focused home for everything you need to get done.
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/85">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-white/10 text-teal">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <PreviewCard />
        </div>

        <p className="relative text-xs text-white/45">Africa Technology Forum · Warm Up Exercise</p>
      </section>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <Link to="/" aria-label="ATF TaskFlow home" className="mb-8 rounded-xl lg:hidden">
          <Logo size="lg" />
        </Link>
        <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-xl shadow-navy/5 sm:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
