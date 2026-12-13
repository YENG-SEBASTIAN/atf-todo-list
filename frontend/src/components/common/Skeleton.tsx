import { cn } from '../../utils/cn';

export default function Skeleton({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block animate-pulse rounded-md', onDark ? 'bg-white/10' : 'bg-navy-soft', className)}
    />
  );
}
