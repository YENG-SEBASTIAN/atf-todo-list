import { cn } from '../../utils/cn';

interface ProgressBarProps {
  value: number;
  label: string;
  fillClassName?: string;
  className?: string;
}

export default function ProgressBar({ value, label, fillClassName = 'bg-teal', className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn('h-2 overflow-hidden rounded-full bg-navy-soft', className)}
    >
      <span
        className={cn('block h-full rounded-full transition-[width] duration-500 ease-out', fillClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
