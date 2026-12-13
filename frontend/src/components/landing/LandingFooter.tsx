import { Link } from 'react-router';

import Logo from '../common/Logo';

const CURRENT_YEAR = new Date().getFullYear();

export default function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted">
            A secure, responsive to-do list built for the Africa Technology Forum Warm Up Exercise.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
          <a href="#features" className="text-muted hover:text-navy">Features</a>
          <a href="#how-it-works" className="text-muted hover:text-navy">How it works</a>
          <a href="#faq" className="text-muted hover:text-navy">FAQ</a>
          <Link to="/login" className="text-muted hover:text-navy">Sign in</Link>
          <Link to="/register" className="text-teal-strong hover:underline">Create account</Link>
        </nav>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-subtle">
        © {CURRENT_YEAR} ATF TaskFlow. All rights reserved.
      </div>
    </footer>
  );
}
