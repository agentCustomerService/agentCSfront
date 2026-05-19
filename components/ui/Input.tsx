'use client';

import React, { InputHTMLAttributes, forwardRef, useId } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', id, ...props }, ref) => {
    const reactId = useId();
    const inputId = id || reactId;

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-400"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            className={`
              w-full px-4 py-3 rounded-xl border bg-white/70 dark:bg-black/40 backdrop-blur-sm
              text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-600
              shadow-sm transition-all duration-200 ease-in-out
              outline-none ring-2 ring-transparent
              ${
                error
                  ? 'border-red-500/60 dark:border-red-500/50 focus:border-red-500 focus:ring-red-100 dark:focus:ring-red-950/30'
                  : 'border-slate-200 dark:border-zinc-800/80 focus:border-orange-500 dark:focus:border-orange-400 focus:ring-orange-100 dark:focus:ring-orange-950/30'
              }
              disabled:opacity-60 disabled:cursor-not-allowed
              ${className}
            `}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-xs font-medium text-red-500 animate-fade-in flex items-center gap-1 mt-0.5">
            <svg
              className="w-3.5 h-3.5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            {error}
          </p>
        ) : helperText ? (
          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
