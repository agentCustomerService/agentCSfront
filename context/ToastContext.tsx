'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

interface ToastContextType {
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
      
      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`
              p-4 rounded-2xl border shadow-xl flex items-start gap-3 backdrop-blur-md pointer-events-auto animate-slide-in
              ${
                t.type === 'success'
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-800/25 text-emerald-900 dark:text-emerald-300'
                  : t.type === 'error'
                  ? 'bg-rose-50/90 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-800/25 text-rose-900 dark:text-rose-300'
                  : t.type === 'warning'
                  ? 'bg-amber-50/90 dark:bg-amber-950/20 border-amber-200/50 dark:border-amber-800/25 text-amber-900 dark:text-amber-300'
                  : 'bg-sky-50/90 dark:bg-sky-950/20 border-sky-200/50 dark:border-sky-800/25 text-sky-900 dark:text-sky-300'
              }
            `}
          >
            {/* Status Icons */}
            <div className="shrink-0 mt-0.5">
              {t.type === 'success' && (
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xs font-bold">✓</div>
              )}
              {t.type === 'error' && (
                <div className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center text-xs font-bold">✕</div>
              )}
              {t.type === 'warning' && (
                <div className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xs font-bold">!</div>
              )}
              {t.type === 'info' && (
                <div className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center text-xs font-bold">i</div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 space-y-1">
              <h4 className="text-sm font-bold leading-none">{t.title}</h4>
              {t.message && <p className="text-xs opacity-75">{t.message}</p>}
            </div>

            {/* Close Button */}
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0 p-0.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
