'use client';

import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useBrewOps();

  if (toasts.length === 0) return null;

  const styleMap = {
    success: {
      border: 'border-emerald-500/40 bg-zinc-900/95',
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />,
      bar: 'bg-emerald-500',
    },
    info: {
      border: 'border-sky-500/40 bg-zinc-900/95',
      icon: <Info className="h-5 w-5 text-sky-400 shrink-0" />,
      bar: 'bg-sky-500',
    },
    warning: {
      border: 'border-amber-500/40 bg-zinc-900/95',
      icon: <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />,
      bar: 'bg-amber-500',
    },
    error: {
      border: 'border-rose-500/40 bg-zinc-900/95',
      icon: <XCircle className="h-5 w-5 text-rose-400 shrink-0" />,
      bar: 'bg-rose-500',
    },
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const cfg = styleMap[toast.variant];
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 shadow-2xl shadow-black/60 backdrop-blur-md transition-all ${cfg.border}`}
          >
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${cfg.bar}`} />
            <div className="flex items-start gap-3 pl-1.5">
              {cfg.icon}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-100">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
                aria-label="Bildirimi kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
