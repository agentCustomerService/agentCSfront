'use client';

import React from 'react';

interface FormWrapperProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  error?: string | null;
  success?: string | null;
}

export const FormWrapper: React.FC<FormWrapperProps> = ({
  title,
  description,
  children,
  footer,
  error,
  success,
}) => {
  return (
    <div className="w-full max-w-md mx-auto">
      {/* Premium Outer Card with Glow Effects */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md shadow-2xl p-8 sm:p-10 text-center animate-fade-in-up">
        {/* Top Gradient Decorative Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500" />
        
        {/* Glow Spheres (Decorative background Elements) */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                {description}
              </p>
            )}
          </div>

          {/* Form-level Success Message */}
          {success && (
            <div className="flex items-start gap-3 p-4 text-sm font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/30 rounded-2xl text-left animate-shake">
              <svg
                className="w-5 h-5 shrink-0 text-emerald-500 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{success}</span>
            </div>
          )}

          {/* Form-level Error Message */}
          {error && (
            <div className="flex items-start gap-3 p-4 text-sm font-medium text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-950/30 border border-red-200/50 dark:border-red-800/30 rounded-2xl text-left animate-shake">
              <svg
                className="w-5 h-5 shrink-0 text-red-500 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Card Body */}
          <div className="space-y-4">{children}</div>

          {/* Card Footer */}
          {footer && (
            <div className="pt-4 border-t border-slate-100 dark:border-zinc-900 text-sm text-slate-500 dark:text-zinc-400">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FormWrapper;
