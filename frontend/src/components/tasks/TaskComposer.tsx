import { Plus } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';

import { cn } from '../../utils/cn';
import { parseApiError } from '../../utils/apiError';
import { LIMITS, validateTaskText } from '../../utils/validation';
import Button from '../common/Button';
import FieldError from '../common/FieldError';

export default function TaskComposer({ onAdd }: { onAdd: (text: string) => Promise<void> }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const [isSubmitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateTaskText(text);
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    try {
      await onAdd(text);
      setText('');
    } catch (err) {
      const parsed = parseApiError(err, 'We couldn’t add this task.');
      setError(parsed.fieldErrors.text ?? parsed.message);
    } finally {
      setSubmitting(false);
      inputRef.current?.focus();
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <div
        className={cn(
          'flex items-center gap-2 rounded-2xl border-[1.5px] bg-surface py-1.5 pr-1.5 pl-4 shadow-xs transition focus-within:ring-4',
          error ? 'border-danger focus-within:ring-danger/15' : 'border-line focus-within:border-teal focus-within:ring-teal/25',
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-teal-light text-teal-strong"
        >
          <Plus className="size-4" />
        </span>
        <label htmlFor={inputId} className="sr-only">
          New task
        </label>
        <input
          ref={inputRef}
          id={inputId}
          placeholder="Add a task and press Enter…"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            if (error) setError(undefined);
          }}
          maxLength={LIMITS.taskText}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          autoComplete="off"
          disabled={isSubmitting}
          className="h-10 min-w-0 flex-1 bg-transparent text-base placeholder:text-subtle focus:outline-none focus-visible:outline-none"
        />
        <Button type="submit" size="sm" isLoading={isSubmitting} className="min-h-10">
          <span className="hidden sm:inline">Add task</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </form>
  );
}
