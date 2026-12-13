import { Plus } from 'lucide-react';

export default function NewListCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-52 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong p-5 text-center transition hover:border-teal hover:bg-teal-soft"
    >
      <span
        aria-hidden="true"
        className="mb-1 inline-flex size-11 items-center justify-center rounded-full bg-teal text-navy shadow-teal transition duration-300 group-hover:rotate-90"
      >
        <Plus className="size-5" />
      </span>
      <span className="font-bold text-navy">Create a new list</span>
      <span className="text-sm text-muted">Group tasks by project, place or priority</span>
    </button>
  );
}
