import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

import type { ToastType } from '../../contexts/ToastContext';
import { useToast } from '../../hooks/useToast';
import { cn } from '../../utils/cn';

const STYLES: Record<ToastType, { icon: typeof Info; bar: string; iconColor: string }> = {
  success: { icon: CheckCircle2, bar: 'bg-teal', iconColor: 'text-teal' },
  error: { icon: XCircle, bar: 'bg-danger', iconColor: 'text-danger-on-dark' },
  info: { icon: Info, bar: 'bg-amber', iconColor: 'text-amber' },
};

export default function ToastViewport() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className={cn(
        'pointer-events-none fixed z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-3',
        'top-4 left-1/2 -translate-x-1/2 sm:top-auto sm:right-6 sm:bottom-6 sm:left-auto sm:translate-x-0',
      )}
    >
      {toasts.map((toast) => {
        const { icon: Icon, bar, iconColor } = STYLES[toast.type];
        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto relative flex animate-toast-in items-start gap-3 overflow-hidden rounded-xl bg-navy p-4 pl-5 text-white shadow-2xl"
          >
            <span className={cn('absolute inset-y-0 left-0 w-1', bar)} aria-hidden="true" />
            <Icon className={cn('size-5 shrink-0', iconColor)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.message && <p className="mt-0.5 text-sm text-white/70">{toast.message}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
