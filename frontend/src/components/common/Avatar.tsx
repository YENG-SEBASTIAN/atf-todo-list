import { cn } from '../../utils/cn';
import { getInitials } from '../../utils/format';

export default function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-amber font-bold tracking-wide text-navy',
        size === 'sm' ? 'size-8 rounded-lg text-xs' : 'size-10 rounded-xl text-sm',
      )}
    >
      {getInitials(name)}
    </span>
  );
}
