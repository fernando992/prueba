import { forwardRef } from 'react';
import { cn } from '@/core/lib/utils';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  loading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:   'bg-clinical-600 text-white hover:bg-clinical-700 active:bg-clinical-800 shadow-xs hover:shadow-elevated',
  secondary: 'bg-clinical-50 text-clinical-700 hover:bg-clinical-100 active:bg-clinical-200',
  outline:   'bg-white/80 text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 active:bg-slate-100',
  ghost:     'text-slate-500 hover:bg-slate-100/70 hover:text-slate-700 active:bg-slate-200/50',
  danger:    'bg-red-50 text-red-600 hover:bg-red-100 active:bg-red-200',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-5 text-[13px] gap-2 rounded-xl',
  lg: 'h-12 px-7 text-sm gap-2.5 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', icon, loading, children, className, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold',
        'transition-all duration-200 ease-out cursor-pointer select-none',
        'disabled:opacity-40 disabled:pointer-events-none',
        'focus-visible:outline-2 focus-visible:outline-clinical-500 focus-visible:outline-offset-2',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : icon ? (
        <span className="flex items-center justify-center shrink-0">{icon}</span>
      ) : null}
      {children && <span>{children}</span>}
    </button>
  ),
);

Button.displayName = 'Button';
