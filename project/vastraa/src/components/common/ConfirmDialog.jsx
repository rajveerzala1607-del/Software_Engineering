import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-royal-black/65 backdrop-blur-xs"
        onClick={onCancel}
      />

      <div className="relative z-10 w-full max-w-md bg-ivory text-royal-black border border-champagne-beige shadow-2xl p-6 sm:p-7 space-y-5">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation dialog"
          className="absolute top-4 right-4 p-1.5 text-royal-black/50 hover:text-royal-black"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 shrink-0 flex items-center justify-center border ${
              destructive
                ? 'border-red-300 bg-red-50 text-red-700'
                : 'border-antique-gold bg-champagne-beige/30 text-antique-gold-dark'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-antique-gold-dark">
              Confirmation Required
            </p>
            <h3 className="font-serif text-2xl text-royal-black mt-0.5">{title}</h3>
            <p className="text-xs sm:text-sm text-royal-black/75 mt-2 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-champagne-beige">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-5 py-2.5 border border-champagne-beige bg-pure-white text-[10px] tracking-[0.2em] uppercase hover:border-royal-black transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`px-5 py-2.5 text-[10px] tracking-[0.2em] uppercase font-medium transition-colors disabled:opacity-60 ${
              destructive
                ? 'bg-red-700 text-white hover:bg-red-800'
                : 'bg-royal-black text-ivory hover:bg-antique-gold hover:text-royal-black'
            }`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
