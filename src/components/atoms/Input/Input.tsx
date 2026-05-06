import { forwardRef } from 'react';
import { cn } from '@/core/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] font-medium text-slate-600 tracking-tight">
            {label}
          </label>
        )}
        <div className="flex items-center gap-3">
          {leftIcon && (
            <div className="h-12 w-12 rounded-2xl bg-white/80 border border-slate-200/80 flex items-center justify-center shrink-0 shadow-sm text-clinical-600">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'flex-1 w-full h-12 bg-white/80 text-[15px] text-slate-800 placeholder:text-slate-400',
              'border border-slate-200/80 rounded-2xl',
              'transition-all duration-200 ease-out',
              'hover:border-slate-300',
              'focus:outline-none focus:border-clinical-400 focus:ring-[3px] focus:ring-clinical-100',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'px-5',
              error && 'border-red-300 focus:border-red-400 focus:ring-red-100',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <div className="h-12 w-12 rounded-2xl bg-white/80 border border-slate-200/80 flex items-center justify-center shrink-0 shadow-sm text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>
        {hint && !error && <p className="text-[11px] text-slate-400 ml-0.5">{hint}</p>}
        {error && <p className="text-[11px] text-red-500 ml-0.5">{error}</p>}
      </div>
    );
  },
);

Input.displayName = 'Input';
