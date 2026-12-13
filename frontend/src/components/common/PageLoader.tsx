import Logo from './Logo';
import Spinner from './Spinner';

export default function PageLoader({ label = 'Loading ATF TaskFlow' }: { label?: string }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden bg-canvas">
      <span className="pointer-events-none absolute -top-24 left-1/4 size-80 rounded-full bg-teal/15 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute right-1/4 -bottom-24 size-80 rounded-full bg-amber/15 blur-3xl" aria-hidden="true" />
      <Logo size="lg" />
      <Spinner size="md" label={label} className="text-teal" />
    </div>
  );
}
