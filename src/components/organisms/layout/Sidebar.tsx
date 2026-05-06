import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FlaskConical,
  FileText, ChevronLeft, ChevronRight, Microscope, BookOpen,
  PlusCircle, Users,
} from 'lucide-react';
import { cn } from '@/core/lib/utils';
import { useAppStore } from '@/core/stores/appStore';

const navItems = [
  { path: '/nueva-orden', label: 'Nueva Orden', icon: PlusCircle, accent: true },
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/catalogo', label: 'Catálogo', icon: BookOpen },
  { path: '/recepcion', label: 'Recepción', icon: Users },
  { path: '/resultados', label: 'Resultados', icon: FlaskConical },
  { path: '/reportes', label: 'Reportes', icon: FileText },
];

export function Sidebar() {
  const collapsed = useAppStore(s => s.sidebarCollapsed);
  const toggle = useAppStore(s => s.toggleSidebar);
  const location = useLocation();

  return (
    <aside className={cn(
      'flex flex-col h-full glass-strong border-r border-slate-200/40 transition-all duration-300 shrink-0',
      collapsed ? 'w-[72px]' : 'w-[240px]',
    )}>

      {/* ── Logo ──────────────────────────────────── */}
      <div className={cn(
        'flex items-center h-16 border-b border-slate-100/60 shrink-0',
        collapsed ? 'justify-center px-0' : 'gap-3 px-5',
      )}>
        <div className="flex items-center justify-center h-9 w-9 rounded-xl gradient-brand shrink-0 shadow-sm">
          <Microscope className="h-[18px] w-[18px] text-white" />
        </div>
        {!collapsed && (
          <div className="animate-fade-in">
            <h1 className="text-sm font-bold text-slate-800 tracking-tight leading-none">SGLC</h1>
            <p className="text-[10px] text-slate-400 tracking-widest uppercase mt-0.5">Laboratorio</p>
          </div>
        )}
      </div>

      {/* ── Navigation ────────────────────────────── */}
      <nav className={cn('flex-1 py-5 overflow-y-auto', collapsed ? 'px-2' : 'px-3')}>
        {/* Accent item */}
        <div className="mb-3">
          {navItems.filter(i => i.accent).map(item => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink key={item.path} to={item.path} title={collapsed ? item.label : undefined}
                className={cn(
                  'flex items-center rounded-xl font-semibold transition-all duration-200',
                  'hover-zoom',
                  collapsed ? 'justify-center h-11 w-11 mx-auto' : 'gap-3 px-4 h-11',
                  isActive
                    ? 'gradient-brand text-white shadow-md shadow-clinical-600/20'
                    : 'bg-clinical-50/80 text-clinical-700 hover:bg-clinical-100',
                  collapsed ? 'text-[0px]' : 'text-[13px]',
                )}>
                <item.icon className={cn('shrink-0', collapsed ? 'h-5 w-5' : 'h-[18px] w-[18px]')} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </div>

        <div className={cn('h-px bg-slate-100/60 mb-4', collapsed ? 'mx-2' : 'mx-3')} />

        {/* Standard items */}
        <div className="space-y-1">
          {navItems.filter(i => !i.accent).map(item => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink key={item.path} to={item.path} title={collapsed ? item.label : undefined}
                className={cn(
                  'flex items-center rounded-xl font-medium transition-all duration-200',
                  'hover-zoom',
                  collapsed ? 'justify-center h-10 w-10 mx-auto' : 'gap-3 px-4 h-10',
                  isActive
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-white/60 hover:text-slate-800',
                  collapsed ? 'text-[0px]' : 'text-[13px]',
                )}>
                <item.icon className={cn('shrink-0', collapsed ? 'h-[18px] w-[18px]' : 'h-4 w-4')} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* ── Footer ────────────────────────────────── */}
      <div className="p-3 border-t border-slate-100/40 shrink-0">
        {!collapsed && <p className="text-[10px] text-slate-300 text-center mb-2 tracking-wider">v1.0.0</p>}
        <button onClick={toggle}
          className="flex items-center justify-center w-full h-8 rounded-xl text-slate-400 hover:bg-white/60 hover:text-slate-600 transition-all cursor-pointer">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
}
