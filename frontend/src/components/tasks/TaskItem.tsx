import { Check, Pencil, Trash2 } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import type { TodoItem } from '../../types';
import { parseApiError } from '../../utils/apiError';
import { cn } from '../../utils/cn';
import { formatRelativeTime } from '../../utils/format';
import { LIMITS, validateTaskText } from '../../utils/validation';
import Button from '../common/Button';
import FieldError from '../common/FieldError';
import IconButton from '../common/IconButton';
import Spinner from '../common/Spinner';

interface TaskItemProps {
  task: TodoItem;
  onToggle: (task: TodoItem) => Promise<void>;
  onSave: (task: TodoItem, text: string) => Promise<void>;
  onRequestDelete: (task: TodoItem) => void;
}

export default function TaskItem({ task, onToggle, onSave, onRequestDelete }: TaskItemProps) {
  const [isEditing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.text);
  const [isToggling, setToggling] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState<string>();

  const errorId = `task-${task.id}-error`;

  async function handleToggle() {
    setToggling(true);
    setError(undefined);
    try {
      await onToggle(task);
    } catch (err) {
      setError(parseApiError(err, 'We couldn’t update this task.').message);
    } finally {
      setToggling(false);
    }
  }

  function startEditing() {
    setDraft(task.text);
    setError(undefined);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setError(undefined);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateTaskText(draft);
    setError(validationError);
    if (validationError) return;
    if (draft.trim() === task.text) {
      cancelEditing();
      return;
    }

    setSaving(true);
    try {
      await onSave(task, draft.trim());
      setEditing(false);
    } catch (err) {
      const parsed = parseApiError(err, 'We couldn’t save this task.');
      setError(parsed.fieldErrors.text ?? parsed.message);
    } finally {
      setSaving(false);
    }
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      cancelEditing();
    }
  }

  return (
    <li
      className={cn(
        'group flex flex-col gap-2 rounded-2xl border px-4 py-3 transition',
        task.is_completed
          ? 'border-line/70 bg-canvas'
          : 'border-line bg-surface shadow-xs hover:border-line-strong hover:shadow-card',
      )}
    >
      <div className="flex items-start gap-3">
        <label className="relative mt-0.5 inline-flex shrink-0 cursor-pointer">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={task.is_completed}
            onChange={handleToggle}
            disabled={isToggling || isEditing}
            aria-label={task.is_completed ? `Mark “${task.text}” as not completed` : `Mark “${task.text}” as completed`}
            aria-describedby={error ? errorId : undefined}
          />
          <span
            aria-hidden="true"
            className={cn(
              'flex size-6 items-center justify-center rounded-full border-2 transition',
              'peer-focus-visible:ring-4 peer-focus-visible:ring-teal/35 peer-disabled:cursor-wait',
              task.is_completed
                ? 'border-teal bg-teal text-navy'
                : 'border-line-strong bg-surface text-teal group-hover:border-teal',
            )}
          >
            {isToggling ? <Spinner size="sm" label="Saving" /> : task.is_completed && <Check className="size-3.5" strokeWidth={3} />}
          </span>
        </label>

        {isEditing ? (
          <form onSubmit={handleSave} className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center" noValidate>
            <label htmlFor={`task-${task.id}-edit`} className="sr-only">
              Edit task
            </label>
            <input
              id={`task-${task.id}-edit`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleEditKeyDown}
              maxLength={LIMITS.taskText}
              disabled={isSaving}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border-[1.5px] border-teal bg-surface px-3 py-1.5 ring-4 ring-teal/20 focus:outline-none focus-visible:outline-none"
            />
            <div className="flex gap-2">
              <Button type="submit" size="sm" isLoading={isSaving}>
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={cancelEditing} disabled={isSaving}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div className="min-w-0 flex-1">
              <p
                className={cn(
                  'text-[15px] break-words',
                  task.is_completed ? 'text-muted line-through decoration-subtle' : 'text-ink',
                )}
              >
                {task.text}
              </p>
              <p className="mt-0.5 text-xs text-subtle">
                {task.is_completed ? 'Completed' : 'Added'} {formatRelativeTime(task.is_completed ? task.updated_at : task.created_at)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5 transition pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
              {!task.is_completed && (
                <IconButton aria-label={`Edit “${task.text}”`} size="sm" onClick={startEditing}>
                  <Pencil />
                </IconButton>
              )}
              <IconButton aria-label={`Delete “${task.text}”`} size="sm" variant="danger" onClick={() => onRequestDelete(task)}>
                <Trash2 />
              </IconButton>
            </div>
          </>
        )}
      </div>
      {error && (
        <div className="pl-9">
          <FieldError id={errorId}>{error}</FieldError>
        </div>
      )}
    </li>
  );
}
