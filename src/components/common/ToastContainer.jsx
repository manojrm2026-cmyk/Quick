import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 flex max-w-sm flex-col gap-2 sm:bottom-6">
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'bg-brand-900 text-white border-brand-700'
            : toast.type === 'error'
            ? 'bg-red-700 text-white border-red-600'
            : 'bg-slate-900 text-white border-slate-700';
        const Icon =
          toast.type === 'success' ? CheckCircle2 : toast.type === 'error' ? AlertCircle : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-fade-slide-up flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl ${styles}`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              className="rounded-lg p-1 opacity-75 hover:bg-white/15 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
