import { cn } from '../../utils/cn';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const SIZES = { sm: 'size-3.5 border-2', md: 'size-5 border-2', lg: 'size-8 border-3' };

export default function Spinner({ size = 'md', label = 'Loading', className }: SpinnerProps) {
  return (
    <span
      role="status"
      className={cn('inline-block shrink-0 animate-spin rounded-full border-current border-r-transparent', SIZES[size], className)}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}
