import { ListTodo } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { parseApiError } from '../../utils/apiError';
import { LIMITS, validateListName } from '../../utils/validation';
import Alert from '../common/Alert';
import Button from '../common/Button';
import Modal from '../common/Modal';
import TextField from '../common/TextField';

interface ListFormModalProps {
  mode: 'create' | 'rename';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export default function ListFormModal({ mode, initialName = '', onClose, onSubmit }: ListFormModalProps) {
  const [name, setName] = useState(initialName);
  const [fieldError, setFieldError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [isSubmitting, setSubmitting] = useState(false);

  const isCreate = mode === 'create';
  const formId = `list-form-${mode}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateListName(name);
    setFieldError(error);
    setFormError(undefined);
    if (error) return;

    if (!isCreate && name.trim() === initialName.trim()) {
      onClose();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(name);
    } catch (err) {
      const parsed = parseApiError(err, 'We couldn’t save this list.');
      setFieldError(parsed.fieldErrors.name);
      if (!parsed.fieldErrors.name) setFormError(parsed.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      isDismissable={!isSubmitting}
      title={isCreate ? 'Create a new list' : 'Rename list'}
      description={isCreate ? 'Give your list a short, memorable name.' : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} isLoading={isSubmitting}>
            {isCreate ? 'Create list' : 'Save name'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert>{formError}</Alert>}
        <TextField
          label="List name"
          name="name"
          placeholder="e.g. Work, Groceries, Weekend"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={fieldError}
          leftIcon={<ListTodo />}
          maxLength={LIMITS.listName}
          autoComplete="off"
          autoFocus
        />
      </form>
    </Modal>
  );
}
