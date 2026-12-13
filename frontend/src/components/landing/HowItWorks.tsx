import { ListPlus, PartyPopper, UserPlus } from 'lucide-react';

import { cn } from '../../utils/cn';
import SectionHeading from './SectionHeading';

const STEPS = [
  {
    icon: UserPlus,
    title: 'Create your free account',
    text: 'Sign up with a username, email and password. It takes less than a minute.',
    accent: 'bg-teal text-navy',
  },
  {
    icon: ListPlus,
    title: 'Make your first list',
    text: 'Name it after a project, a place or a week, then start adding tasks.',
    accent: 'bg-amber text-navy',
  },
  {
    icon: PartyPopper,
    title: 'Tick things off',
    text: 'Mark tasks complete as you go and watch your progress ring fill up.',
    accent: 'bg-white text-navy',
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-heading"
      className="relative scroll-mt-20 overflow-hidden bg-navy py-24 text-white"
    >
      <span className="pointer-events-none absolute -top-32 left-1/4 size-96 rounded-full bg-teal/20 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 -bottom-32 size-96 rounded-full bg-amber/15 blur-3xl" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading id="how-heading" eyebrow="How it works" title="From sign-up to done in three steps" onDark />

        <ol className="mt-16 grid gap-6 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text, accent }, index) => (
            <li key={title} className="relative rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm">
              <span
                className="absolute top-6 right-7 text-6xl leading-none font-extrabold text-white/10"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span className={cn('inline-flex size-12 items-center justify-center rounded-2xl shadow-lg', accent)}>
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg text-white">
                <span className="sr-only">Step {index + 1}: </span>
                {title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-white/70">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
