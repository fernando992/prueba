import { cn } from '@/core/lib/utils';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const styles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100/80 text-slate-600',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger:  'bg-red-50 text-red-600',
  info:    'bg-clinical-50 text-clinical-700',
  outline: 'bg-white border border-slate-200 text-slate-500',
};

const dots: Record<BadgeVariant, string> = {
  default: 'bg-slate-400',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger:  'bg-red-500',
  info:    'bg-clinical-500',
  outline: 'bg-slate-400',
};

export function Badge({ children, variant = 'default', className, dot }: BadgeProps) {
  return (
    <span className={cn('status-badge', styles[variant], className)}>
      {dot && <span className={cn('h-[5px] w-[5px] rounded-full', dots[variant])} />}
      {children}
    </span>
  );
}
