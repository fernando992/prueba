import { useEffect, useState } from 'react';
import {
  DollarSign, Users, Clock, TrendingUp, ArrowUpRight,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '@/components/molecules/Card';
import { cn, formatCurrency } from '@/core/lib/utils';
import * as api from '@/core/services/api';
import type { DashboardStats, IngresoSemanal, IngresoMensual, AfluenciaDiaria, TopExamen } from '@/core/types';

const PIE_COLORS = ['#0c80f2', '#36a3ff', '#7cc4ff', '#b9deff', '#e0efff'];

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  iconBg: string;
  iconColor: string;
}

function StatCard({ label, value, icon, trend, iconBg, iconColor }: StatCardProps) {
  return (
    <Card glass padding="lg" hover className="animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          {trend && (
            <div className="flex items-center gap-1 mt-2 text-xs font-medium text-emerald-600">
              <ArrowUpRight className="h-3.5 w-3.5" /> {trend}
            </div>
          )}
        </div>
        <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center', iconBg)}>
          <span className={iconColor}>{icon}</span>
        </div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [semanal, setSemanal] = useState<IngresoSemanal[]>([]);
  const [mensual, setMensual] = useState<IngresoMensual[]>([]);
  const [afluencia, setAfluencia] = useState<AfluenciaDiaria[]>([]);
  const [topExamenes, setTopExamenes] = useState<TopExamen[]>([]);

  useEffect(() => {
    api.getDashboardStats().then(setStats);
    api.getIngresosSemanal().then(setSemanal);
    api.getIngresosMensual().then(setMensual);
    api.getAfluencia().then(setAfluencia);
    api.getTopExamenes().then(setTopExamenes);
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 border-2 border-clinical-200 border-t-clinical-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1600px]">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">Inteligencia de negocios — Resumen del día</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Ingresos Hoy"
          value={formatCurrency(stats.totalIngresosHoy)}
          icon={<DollarSign className="h-5 w-5" />}
          iconBg="bg-emerald-50" iconColor="text-emerald-600"
          trend="+12% vs ayer"
        />
        <StatCard
          label="Pacientes Atendidos"
          value={stats.pacientesAtendidosHoy}
          icon={<Users className="h-5 w-5" />}
          iconBg="bg-clinical-50" iconColor="text-clinical-600"
          trend="+3 vs ayer"
        />
        <StatCard
          label="Exámenes Pendientes"
          value={stats.examenesPendientes}
          icon={<Clock className="h-5 w-5" />}
          iconBg="bg-amber-50" iconColor="text-amber-600"
        />
      </div>

      {/* Charts Row 1 — Ingresos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Ingresos Semanal — Area */}
        <Card glass padding="lg" hover>
          <CardHeader>
            <CardTitle>Ingresos Semanal</CardTitle>
            <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <TrendingUp className="h-3.5 w-3.5" /> Esta semana
            </div>
          </CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={semanal}>
                <defs>
                  <linearGradient id="gSemanal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c80f2" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0c80f2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dia" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(v: number) => [formatCurrency(v), 'Ingresos']} />
                <Area type="monotone" dataKey="ingresos" stroke="#0c80f2" strokeWidth={2.5} fill="url(#gSemanal)" dot={{ fill: '#0c80f2', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Ingresos Mensual — Area */}
        <Card glass padding="lg" hover>
          <CardHeader>
            <CardTitle>Ingresos Mensual</CardTitle>
            <span className="text-xs text-slate-400">2026</span>
          </CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mensual}>
                <defs>
                  <linearGradient id="gMensual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000000).toFixed(1)}M`} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(v: number) => [formatCurrency(v), 'Ingresos']} />
                <Area type="monotone" dataKey="ingresos" stroke="#10b981" strokeWidth={2.5} fill="url(#gMensual)" dot={{ fill: '#10b981', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 — Afluencia + Top Exámenes */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Afluencia — Bar */}
        <Card glass padding="lg" hover className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Afluencia de Pacientes</CardTitle>
            <span className="text-xs text-slate-400">Pacientes por día de la semana</span>
          </CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={afluencia} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dia" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(v: number) => [v, 'Pacientes']} />
                <Bar dataKey="pacientes" fill="#0c80f2" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top Exámenes — Pie */}
        <Card glass padding="lg" hover className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top 5 Exámenes</CardTitle>
          </CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topExamenes}
                  cx="50%" cy="45%"
                  innerRadius={45} outerRadius={75}
                  paddingAngle={3} dataKey="cantidad" nameKey="nombre"
                >
                  {topExamenes.map((_e, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" iconType="circle" iconSize={7}
                  wrapperStyle={{ fontSize: '10px', color: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                  formatter={(v: number) => [v, 'solicitudes']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
