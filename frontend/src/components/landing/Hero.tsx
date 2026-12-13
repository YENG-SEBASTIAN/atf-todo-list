import { ArrowRight, Check, Sparkles } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import Badge from '../common/Badge';
import ButtonLink from '../common/ButtonLink';
import AppPreview from './AppPreview';

const HIGHLIGHTS = ['Free to use', 'Private to your account', 'Works on any device'];

export default function Hero() {
  const { status } = useAuth();
  const isSignedIn = status === 'authenticated';

  return (
    <section className="relative overflow-hidden">
      <span className="pointer-events-none absolute -top-40 -left-32 size-[32rem] rounded-full bg-teal/20 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute top-40 -right-40 size-[28rem] rounded-full bg-amber/20 blur-3xl" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(20_33_61/0.07)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom,black,transparent)] [background-size:24px_24px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-4 pt-14 pb-24 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20 lg:pb-32">
        <div className="flex flex-col items-start gap-6">
          <Badge tone="teal" icon={<Sparkles />}>
            Africa Technology Forum · Warm Up Exercise
          </Badge>

          <h1 className="text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            Organise your day, <span className="text-teal-strong">one list</span> at a{' '}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10">time.</span>
              <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-full bg-amber/60 sm:h-4" aria-hidden="true" />
            </span>
          </h1>

          <p className="max-w-xl text-lg text-muted">
            ATF TaskFlow is a simple, secure to-do list. Create lists for every part of your life, add tasks in
            seconds, and always know what’s still left to do.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {isSignedIn ? (
              <ButtonLink to="/dashboard" size="lg" rightIcon={<ArrowRight />}>
                Open your dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/register" size="lg" rightIcon={<ArrowRight />}>
                  Get started free
                </ButtonLink>
                <ButtonLink to="/login" variant="secondary" size="lg">
                  I already have an account
                </ButtonLink>
              </>
            )}
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-teal-light text-teal-strong">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <AppPreview />
      </div>
    </section>
  );
}
