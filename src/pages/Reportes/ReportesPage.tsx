import { useEffect, useState } from 'react';
import { Download, Printer, Calendar, BarChart3, FileText, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { Button } from '@/components/atoms/Button';
import { Card, CardHeader, CardTitle } from '@/components/molecules/Card';
import { formatCurrency } from '@/core/lib/utils';
import * as api from '@/core/services/api';
import type { IngresoMensual, AfluenciaDiaria, TopExamen } from '@/core/types';

const reportTypes = [
  { id: 'daily', title: 'Reporte Diario', desc: 'Resumen de órdenes del día', icon: Calendar },
  { id: 'financial', title: 'Reporte Financiero', desc: 'Ingresos y facturación', icon: BarChart3 },
  { id: 'tests', title: 'Estadísticas de Exámenes', desc: 'Distribución de pruebas', icon: FileText },
  { id: 'tat', title: 'Tiempos de Respuesta', desc: 'Análisis de TAT', icon: TrendingUp },
];

export function ReportesPage() {
  const [mensual, setMensual] = useState<IngresoMensual[]>([]);
  const [afluencia, setAfluencia] = useState<AfluenciaDiaria[]>([]);
  const [top, setTop] = useState<TopExamen[]>([]);

  useEffect(() => {
    api.getIngresosMensual().then(setMensual);
    api.getAfluencia().then(setAfluencia);
    api.getTopExamenes().then(setTop);
  }, []);

  return (
    <div className="space-y-6 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reportes</h1>
          <p className="text-sm text-slate-500 mt-0.5">Estadísticas y reportes del laboratorio</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<Download className="h-4 w-4" />}>Exportar</Button>
          <Button variant="outline" icon={<Printer className="h-4 w-4" />}>Imprimir</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {reportTypes.map(r => (
          <Card key={r.id} glass padding="lg" hover className="group">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-clinical-50 flex items-center justify-center shrink-0 group-hover:bg-clinical-100 transition-colors">
                <r.icon className="h-5 w-5 text-clinical-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">{r.title}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">{r.desc}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card glass padding="lg" hover>
          <CardHeader><CardTitle>Ingresos Mensuales</CardTitle></CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mensual}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000000).toFixed(1)}M`} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(v: number) => [formatCurrency(v), 'Ingresos']} />
                <Bar dataKey="ingresos" fill="#0c80f2" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card glass padding="lg" hover>
          <CardHeader><CardTitle>Afluencia Semanal</CardTitle></CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={afluencia}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="dia" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Line type="monotone" dataKey="pacientes" stroke="#0c80f2" strokeWidth={2.5} dot={{ fill: '#0c80f2', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card glass padding="lg" hover className="lg:col-span-2">
          <CardHeader><CardTitle>Top Exámenes Solicitados</CardTitle></CardHeader>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="nombre" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={140} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Bar dataKey="cantidad" fill="#36a3ff" radius={[0, 6, 6, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
