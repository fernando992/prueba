import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '@/core/stores/toastStore';
import { cn } from '@/core/lib/utils';
import type { ToastType } from '@/core/types';

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 className="h-[18px] w-[18px] text-emerald-500" />,
  error:   <XCircle className="h-[18px] w-[18px] text-red-500" />,
  warning: <AlertTriangle className="h-[18px] w-[18px] text-amber-500" />,
  info:    <Info className="h-[18px] w-[18px] text-clinical-500" />,
};

const accents: Record<ToastType, string> = {
  success: 'border-l-emerald-400',
  error:   'border-l-red-400',
  warning: 'border-l-amber-400',
  info:    'border-l-clinical-400',
};

export function ToastContainer() {
  const toasts = useToastStore(s => s.toasts);
  const remove = useToastStore(s => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm">
      {toasts.map(t => (
        <div key={t.id}
          className={cn(
            'flex items-start gap-3 glass-strong border border-slate-200/40 border-l-[3px] rounded-xl shadow-dropdown px-5 py-4 animate-slide-up',
            accents[t.type],
          )}>
          <div className="shrink-0 mt-px">{icons[t.type]}</div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-slate-800">{t.title}</p>
            {t.message && <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{t.message}</p>}
          </div>
          <button onClick={() => remove(t.id)}
            className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer mt-px">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
