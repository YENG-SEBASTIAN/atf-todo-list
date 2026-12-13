import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { useAuth } from '../../hooks/useAuth';
import ButtonLink from '../common/ButtonLink';
import Logo from '../common/Logo';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

export default function LandingHeader() {
  const { status } = useAuth();
  const isSignedIn = status === 'authenticated';

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-6">
        <Link to="/" aria-label="ATF TaskFlow home" className="rounded-xl">
          <Logo />
        </Link>

        <nav aria-label="Page sections" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-sm font-medium text-muted transition hover:text-navy">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <ButtonLink to="/dashboard" size="sm" rightIcon={<ArrowRight />}>
              Open dashboard
            </ButtonLink>
          ) : (
            <>
              <ButtonLink to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Sign in
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                Get started
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
