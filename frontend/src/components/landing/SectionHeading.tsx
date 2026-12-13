import { cn } from '../../utils/cn';

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  onDark?: boolean;
}

export default function SectionHeading({ id, eyebrow, title, description, onDark = false }: SectionHeadingProps) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <p className={cn('text-sm font-bold tracking-widest uppercase', onDark ? 'text-teal' : 'text-teal-strong')}>{eyebrow}</p>
      <h2 id={id} className={cn('text-3xl sm:text-4xl', onDark && 'text-white')}>
        {title}
      </h2>
      {description && <p className={cn('text-lg', onDark ? 'text-white/70' : 'text-muted')}>{description}</p>}
    </div>
  );
}
