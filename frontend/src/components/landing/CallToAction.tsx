import { ArrowRight } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import ButtonLink from '../common/ButtonLink';

export default function CallToAction() {
  const { status } = useAuth();
  const isSignedIn = status === 'authenticated';

  return (
    <section aria-labelledby="cta-heading" className="px-4 py-24 sm:px-6">
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] bg-navy px-6 py-16 text-center shadow-2xl shadow-navy/25 sm:px-16">
        <span className="pointer-events-none absolute -top-24 -left-16 size-80 rounded-full bg-teal/30 blur-3xl" aria-hidden="true" />
        <span className="pointer-events-none absolute -right-16 -bottom-24 size-80 rounded-full bg-amber/25 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto flex max-w-xl flex-col items-center gap-5">
          <h2 id="cta-heading" className="text-3xl text-white sm:text-4xl">
            Ready to clear your head?
          </h2>
          <p className="text-lg text-white/70">
            Put everything you need to do in one place and start ticking it off today.
          </p>
          <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            {isSignedIn ? (
              <ButtonLink to="/dashboard" size="lg" rightIcon={<ArrowRight />}>
                Open your dashboard
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/register" size="lg" rightIcon={<ArrowRight />}>
                  Create your free account
                </ButtonLink>
                <ButtonLink to="/login" variant="onDark" size="lg">
                  Sign in
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
