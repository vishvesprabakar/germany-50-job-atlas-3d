import { X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-5 left-1/2 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-md border px-4 py-2.5 text-sm shadow-lg"
      style={{
        backgroundColor: toast.tone === 'error' ? '#FEF3C7' : '#161B18',
        borderColor: toast.tone === 'error' ? '#F59E0B' : '#161B18',
        color: toast.tone === 'error' ? '#92400E' : '#F6F5F0',
      }}
    >
      <span className="truncate">{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          onClick={() => {
            toast.onAction();
            onDismiss();
          }}
          className="shrink-0 font-medium underline underline-offset-4 hover:opacity-80"
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 opacity-70 hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
