import { useState } from 'react';
import { Search, Bell, X } from 'lucide-react';
import { cn } from '@/core/lib/utils';
import { Input } from '@/components/atoms/Input';

const notifications = [
  { id: 1, type: 'warning' as const, title: 'Resultado Crítico', msg: 'Glucosa 350 mg/dL — María García', time: 'Hace 5 min', read: false },
  { id: 2, type: 'info' as const, title: 'Orden Completada', msg: 'Orden #3 lista para validación', time: 'Hace 30 min', read: false },
  { id: 3, type: 'success' as const, title: 'Resultados Validados', msg: 'Orden #8 validada correctamente', time: 'Hace 2h', read: true },
];

export function Header() {
  const [showNotif, setShowNotif] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <header className="flex items-center justify-between h-14 px-6 glass-strong border-b border-slate-200/40 shrink-0">

      {/* ── Search ────────────────────────────────── */}
      <div className="w-[450px]">
        <Input
          placeholder="Buscar pacientes, órdenes..."
          leftIcon={<Search className="h-5 w-5" />}
          className="bg-white/60 border-slate-200/50 rounded-xl"
        />
      </div>

      {/* ── Right Side ────────────────────────────── */}
      <div className="flex items-center gap-3">

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setShowNotif(v => !v)}
            className="relative flex items-center justify-center h-9 w-9 rounded-xl hover:bg-white/60 transition-all cursor-pointer">
            <Bell className="h-[18px] w-[18px] text-slate-400" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 h-4 w-4 flex items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white">
                {unread}
              </span>
            )}
          </button>

          {showNotif && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotif(false)} />
              <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-dropdown border border-slate-200/60 z-50 animate-scale-in overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100/80">
                  <h4 className="text-sm font-semibold text-slate-800">Notificaciones</h4>
                  <button onClick={() => setShowNotif(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {notifications.map(n => (
                    <div key={n.id} className={cn('px-5 py-4 hover:bg-slate-50/50 cursor-pointer transition-colors', !n.read && 'bg-clinical-50/30')}>
                      <div className="flex items-start gap-3">
                        <span className={cn(
                          'mt-1.5 h-2 w-2 rounded-full shrink-0',
                          n.type === 'warning' && 'bg-amber-500',
                          n.type === 'info' && 'bg-clinical-500',
                          n.type === 'success' && 'bg-emerald-500',
                        )} />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-semibold text-slate-800">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">{n.msg}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200/60" />

        {/* User */}
        <div className="flex items-center gap-2.5 cursor-pointer hover:opacity-80 transition-opacity">
          <div className="h-8 w-8 rounded-xl gradient-brand flex items-center justify-center text-[11px] font-bold text-white shadow-sm">
            SV
          </div>
        </div>
      </div>
    </header>
  );
}
