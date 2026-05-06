import { useEffect, useState } from 'react';
import {
  UserPlus, Search, CheckCircle2, Clock, FlaskConical,
  Phone, AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Card, CardHeader, CardTitle } from '@/components/molecules/Card';
import { Badge } from '@/components/atoms/Badge';
import { cn, formatCurrency, formatTime } from '@/core/lib/utils';
import { toast } from '@/core/stores/toastStore';
import * as api from '@/core/services/api';
import type { Paciente, Orden, Examen, EstadoAsistencia } from '@/core/types';

const asistenciaConfig: Record<EstadoAsistencia, { label: string; variant: 'default' | 'warning' | 'success' | 'info'; icon: React.ReactNode }> = {
  pendiente: { label: 'Pendiente', variant: 'warning', icon: <Clock className="h-3 w-3" /> },
  en_proceso: { label: 'En Proceso', variant: 'info', icon: <FlaskConical className="h-3 w-3" /> },
  finalizado: { label: 'Finalizado', variant: 'success', icon: <CheckCircle2 className="h-3 w-3" /> },
};

export function RecepcionPage() {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [examenes, setExamenes] = useState<Examen[]>([]);
  const [filtro, setFiltro] = useState<EstadoAsistencia | 'todos'>('todos');
  const [search, setSearch] = useState('');
  const [showNuevo, setShowNuevo] = useState(false);

  // Form state for new patient + order
  const [form, setForm] = useState({ cedula: '', nombre: '', apellido: '', edad: '', sexo: 'M' as 'M' | 'F', telefono: '' });
  const [selectedExamIds, setSelectedExamIds] = useState<number[]>([]);

  useEffect(() => {
    api.getOrdenes().then(setOrdenes);
    api.getPacientes().then(setPacientes);
    api.getExamenes().then(setExamenes);
  }, []);

  // Filter today's orders
  const hoy = new Date().toISOString().slice(0, 10);
  const ordenesHoy = ordenes.filter(o => o.fecha.startsWith(hoy) || true); // Show all in mock mode

  const filtered = ordenesHoy.filter(o => {
    const matchFiltro = filtro === 'todos' || o.asistencia === filtro;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      o.paciente?.nombre.toLowerCase().includes(q) ||
      o.paciente?.apellido?.toLowerCase().includes(q) ||
      o.paciente?.cedula.includes(q) ||
      String(o.id).includes(q);
    return matchFiltro && matchSearch;
  });

  async function marcarAsistencia(orden: Orden, nuevoEstado: EstadoAsistencia) {
    try {
      const updated = await api.actualizarAsistencia(orden.id, nuevoEstado);
      setOrdenes(prev => prev.map(o => o.id === orden.id ? { ...o, asistencia: updated.asistencia } : o));
      toast.success('Asistencia actualizada', `Orden #${orden.id}: ${asistenciaConfig[nuevoEstado].label}`);
    } catch {
      toast.error('Error', 'No se pudo actualizar la asistencia');
    }
  }

  async function registrarPacienteYOrden() {
    if (!form.cedula || !form.nombre || !form.apellido || !form.edad || !form.telefono) {
      toast.warning('Campos requeridos', 'Complete todos los campos del paciente');
      return;
    }
    if (selectedExamIds.length === 0) {
      toast.warning('Sin exámenes', 'Seleccione al menos un examen');
      return;
    }
    try {
      const paciente = await api.crearPaciente({
        cedula: form.cedula,
        nombre: form.nombre,
        apellido: form.apellido,
        edad: parseInt(form.edad),
        sexo: form.sexo,
        telefono: form.telefono,
        fecha_registro: new Date().toISOString(),
      });
      const orden = await api.crearOrden({
        paciente_id: paciente.id,
        examen_ids: selectedExamIds,
      });
      setOrdenes(prev => [{ ...orden, paciente }, ...prev]);
      setPacientes(prev => [...prev, paciente]);
      setShowNuevo(false);
      setForm({ cedula: '', nombre: '', apellido: '', edad: '', sexo: 'M', telefono: '' });
      setSelectedExamIds([]);
      toast.success('Paciente registrado', `Orden #${orden.id} creada — ${formatCurrency(orden.total)}`);
    } catch {
      toast.error('Error', 'No se pudo registrar el paciente');
    }
  }

  function toggleExam(id: number) {
    setSelectedExamIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  const totalSeleccionado = examenes.filter(e => selectedExamIds.includes(e.id)).reduce((s, e) => s + e.precio, 0);

  return (
    <div className="space-y-5 max-w-[1600px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Recepción</h1>
          <p className="text-sm text-slate-500 mt-0.5">Registro rápido y asistencia diaria</p>
        </div>
        <Button icon={<UserPlus className="h-4 w-4" />} onClick={() => setShowNuevo(true)}>
          Registrar Paciente
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-[450px]">
          <Input placeholder="Buscar paciente o cédula..." leftIcon={<Search className="h-5 w-5" />}
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
          {(['todos', 'pendiente', 'en_proceso', 'finalizado'] as const).map(f => (
            <button key={f} onClick={() => setFiltro(f)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer',
                filtro === f ? 'bg-white text-clinical-700 shadow-xs' : 'text-slate-500 hover:text-slate-700',
              )}>
              {f === 'todos' ? 'Todos' : asistenciaConfig[f].label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">{filtered.length} órdenes</span>
      </div>

      {/* Today's Orders Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 glass shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 w-16">#</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 min-w-[200px]">Paciente</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500">Cédula</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500">Hora</th>
              <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500">Exámenes</th>
              <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500">Total</th>
              <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 w-32">Estado</th>
              <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 w-40">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(orden => {
              const cfg = asistenciaConfig[orden.asistencia];
              return (
                <tr key={orden.id} className="row-hover bg-white/40">
                  <td className="px-6 py-4 font-mono text-[13px] font-bold text-clinical-600">#{orden.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-clinical-50 flex items-center justify-center text-[11px] font-bold text-clinical-600">
                        {(orden.paciente?.nombre || '?')[0]}{(orden.paciente?.apellido || '?')[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-[15px]">{orden.paciente?.nombre} {orden.paciente?.apellido}</p>
                        <p className="text-[11px] text-slate-500">
                          {orden.paciente?.sexo === 'M' ? 'Masculino' : 'Femenino'} · {orden.paciente?.edad} años
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-[13px] text-slate-600">{orden.paciente?.cedula}</td>
                  <td className="px-6 py-4 text-[13px] text-slate-500">{formatTime(orden.fecha)}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {orden.examenes?.map(oe => (
                        <span key={oe.id} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                          {oe.examen?.codigo}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-slate-900 text-[15px]">{formatCurrency(orden.total)}</td>
                  <td className="px-6 py-4 text-center">
                    <Badge variant={cfg.variant} dot>{cfg.label}</Badge>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {orden.asistencia === 'pendiente' && (
                      <Button size="sm" variant="primary"
                        icon={<FlaskConical className="h-3.5 w-3.5" />}
                        onClick={() => marcarAsistencia(orden, 'en_proceso')}>
                        Tomar Muestra
                      </Button>
                    )}
                    {orden.asistencia === 'en_proceso' && (
                      <Button size="sm" variant="outline"
                        icon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                        onClick={() => marcarAsistencia(orden, 'finalizado')}>
                        Finalizar
                      </Button>
                    )}
                    {orden.asistencia === 'finalizado' && (
                      <span className="text-xs text-emerald-600 font-medium flex items-center justify-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completo
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-16 text-slate-400">No hay órdenes para mostrar</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Quick Registration Modal */}
      {showNuevo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowNuevo(false)} />
          <div className="relative glass-strong rounded-2xl shadow-modal w-full max-w-2xl mx-4 animate-scale-in max-h-[90vh] overflow-y-auto border border-white/40">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Registro Rápido de Paciente</h2>
                <button onClick={() => setShowNuevo(false)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer">✕</button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Patient Info */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-clinical-500" /> Datos del Paciente
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Cédula" value={form.cedula} onChange={e => setForm({ ...form, cedula: e.target.value })}
                    placeholder="Ej: 1098765432"
                    onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).form?.querySelector<HTMLInputElement>('[name=nombre]')?.focus()} />
                  <Input label="Nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Nombre" />
                  <Input label="Apellido" value={form.apellido} onChange={e => setForm({ ...form, apellido: e.target.value })}
                    placeholder="Apellidos" />
                  <Input label="Edad" type="number" value={form.edad} onChange={e => setForm({ ...form, edad: e.target.value })}
                    placeholder="Años" />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-slate-700">Sexo</label>
                    <div className="flex gap-2">
                      {(['M', 'F'] as const).map(s => (
                        <button key={s} onClick={() => setForm({ ...form, sexo: s })}
                          className={cn(
                            'flex-1 h-9 rounded-lg border text-sm font-medium transition-colors cursor-pointer',
                            form.sexo === s ? 'bg-clinical-50 border-clinical-300 text-clinical-700' : 'border-slate-300 text-slate-500 hover:bg-slate-50',
                          )}>
                          {s === 'M' ? 'Masculino' : 'Femenino'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input label="Teléfono" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })}
                    leftIcon={<Phone className="h-3.5 w-3.5" />} placeholder="300 123 4567" />
                </div>
              </div>

              {/* Exam Selection */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-clinical-500" /> Seleccionar Exámenes
                </h3>
                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {examenes.map(e => {
                    const selected = selectedExamIds.includes(e.id);
                    return (
                      <button key={e.id} onClick={() => toggleExam(e.id)}
                        className={cn(
                          'flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer',
                          selected
                            ? 'bg-clinical-50 border-clinical-300 ring-1 ring-clinical-200'
                            : 'bg-white border-slate-200 hover:border-clinical-300',
                        )}>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{e.nombre}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{e.codigo}</p>
                        </div>
                        <p className={cn('text-xs font-bold', selected ? 'text-clinical-600' : 'text-slate-900')}>{formatCurrency(e.precio)}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total + Submit */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div>
                  <p className="text-xs text-slate-400">{selectedExamIds.length} exámenes seleccionados</p>
                  <p className="text-xl font-bold text-slate-900">{formatCurrency(totalSeleccionado)}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowNuevo(false)}>Cancelar</Button>
                  <Button onClick={registrarPacienteYOrden}
                    icon={<CheckCircle2 className="h-4 w-4" />}>
                    Registrar y Crear Orden
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
