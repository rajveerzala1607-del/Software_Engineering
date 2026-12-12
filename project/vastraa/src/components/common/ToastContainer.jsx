import { X, Check, Info } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center justify-between gap-3 px-4 py-3.5 bg-royal-black text-ivory border border-antique-gold/40 shadow-xl"
        >
          <div className="flex items-center gap-2.5 text-xs tracking-wide">
            {toast.type === 'success' ? (
              <Check className="w-4 h-4 text-antique-gold shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-antique-gold shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-ivory/60 hover:text-ivory transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
