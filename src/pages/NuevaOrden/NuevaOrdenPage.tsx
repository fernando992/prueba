import { useEffect, useState } from 'react';
import {
  UserPlus, Search, Check, FlaskConical, CreditCard,
  Heart, Droplets, Phone, Mail, MapPin, AlertCircle,
  ChevronRight, X, Stethoscope, ShoppingCart, Trash2,
} from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Card } from '@/components/molecules/Card';
import { cn, formatCurrency } from '@/core/lib/utils';
import { toast } from '@/core/stores/toastStore';
import * as api from '@/core/services/api';
import type { Paciente, Examen } from '@/core/types';

type Step = 'paciente' | 'examenes' | 'resumen';

export function NuevaOrdenPage() {
  const [step, setStep] = useState<Step>('paciente');
  const [examenes, setExamenes] = useState<Examen[]>([]);
  const [searchExam, setSearchExam] = useState('');
  const [pacienteExistente, setPacienteExistente] = useState<Paciente | null>(null);
  const [buscarCedula, setBuscarCedula] = useState('');
  const [modoNuevo, setModoNuevo] = useState(false);

  // Patient form
  const [form, setForm] = useState({
    nombre: '', apellido: '', cedula: '', edad: '', sexo: 'M' as 'M' | 'F',
    telefono: '', email: '', direccion: '', tipo_sangre: '', condicion_medica: '', alergias: '',
  });

  // Selected exams
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => { api.getExamenes().then(setExamenes); }, []);

  const selectedExams = examenes.filter(e => selectedIds.includes(e.id));
  const total = selectedExams.reduce((s, e) => s + e.precio, 0);

  async function buscarPaciente() {
    if (!buscarCedula.trim()) return;
    const all = await api.getPacientes();
    const found = all.find(p => p.cedula === buscarCedula.trim());
    if (found) {
      setPacienteExistente(found);
      setModoNuevo(false);
      toast.info('Paciente encontrado', `${found.nombre} ${found.apellido}`);
    } else {
      setPacienteExistente(null);
      setModoNuevo(true);
      setForm(prev => ({ ...prev, cedula: buscarCedula.trim() }));
      toast.warning('No encontrado', 'Registre los datos del nuevo paciente');
    }
  }

  function toggleExam(id: number) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  async function crearOrden() {
    try {
      let pacienteId: number;
      if (pacienteExistente) {
        pacienteId = pacienteExistente.id;
      } else {
        if (!form.nombre || !form.apellido || !form.cedula || !form.edad || !form.telefono) {
          toast.warning('Campos requeridos', 'Complete nombre, apellido, cédula, edad y teléfono');
          return;
        }
        const nuevo = await api.crearPaciente({
          ...form,
          edad: parseInt(form.edad),
          fecha_registro: new Date().toISOString(),
        });
        pacienteId = nuevo.id;
      }
      const orden = await api.crearOrden({ paciente_id: pacienteId, examen_ids: selectedIds });
      toast.success('¡Orden creada!', `Orden #${orden.id} — Total: ${formatCurrency(orden.total)}`);
      // Reset
      setStep('paciente');
      setPacienteExistente(null);
      setModoNuevo(false);
      setBuscarCedula('');
      setSelectedIds([]);
      setForm({ nombre: '', apellido: '', cedula: '', edad: '', sexo: 'M', telefono: '', email: '', direccion: '', tipo_sangre: '', condicion_medica: '', alergias: '' });
    } catch {
      toast.error('Error', 'No se pudo crear la orden');
    }
  }

  const filteredExams = examenes.filter(e => {
    const q = searchExam.toLowerCase();
    return e.nombre.toLowerCase().includes(q) || e.codigo.toLowerCase().includes(q) || e.categoria.toLowerCase().includes(q);
  });

  const categorias = [...new Set(filteredExams.map(e => e.categoria))];

  const paciente = pacienteExistente || (modoNuevo ? { nombre: form.nombre, apellido: form.apellido } : null);
  const canProceedToExams = !!(pacienteExistente || (modoNuevo && form.nombre && form.apellido && form.cedula));

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Nueva Orden</h1>
          <p className="text-sm text-slate-500 mt-0.5">Registrar paciente y seleccionar exámenes</p>
        </div>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-3 bg-cobalt-50 px-4 py-2 rounded-xl border border-cobalt-200">
            <ShoppingCart className="h-4 w-4 text-cobalt-600" />
            <span className="text-sm font-semibold text-cobalt-900">{selectedIds.length} exámenes</span>
            <span className="text-sm font-bold text-cobalt-600">{formatCurrency(total)}</span>
          </div>
        )}
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-3">
        {[
          { key: 'paciente', label: '1. Paciente', icon: UserPlus },
          { key: 'examenes', label: '2. Exámenes', icon: FlaskConical },
          { key: 'resumen', label: '3. Confirmar', icon: CreditCard },
        ].map((s, i) => (
          <div key={s.key} className="flex items-center gap-3">
            {i > 0 && <ChevronRight className="h-5 w-5 text-slate-300" />}
            <button
              onClick={() => {
                if (s.key === 'paciente') setStep('paciente');
                if (s.key === 'examenes' && canProceedToExams) setStep('examenes');
                if (s.key === 'resumen' && selectedIds.length > 0) setStep('resumen');
              }}
              className={cn(
                'flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-300 hover-zoom cursor-pointer',
                step === s.key ? 'bg-clinical-600 text-white shadow-elevated' : 'bg-white/80 text-slate-500 border border-slate-200 hover:bg-white',
              )}>
              <s.icon className="h-4 w-4" />
              {s.label}
            </button>
          </div>
        ))}
      </div>

      {/* STEP 1 — Patient */}
      {step === 'paciente' && (
        <div className="space-y-4 animate-slide-up">
          {/* Search existing */}
          <Card glass padding="lg" className="space-y-4">
            <h3 className="text-[13px] font-semibold text-slate-500 uppercase tracking-wider">Buscar paciente existente</h3>
            <div className="flex gap-2">
              <div className="flex-1">
                <Input placeholder="Ingrese cédula del paciente..." value={buscarCedula}
                  onChange={e => setBuscarCedula(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && buscarPaciente()}
                  leftIcon={<Search className="h-4 w-4" />} />
              </div>
              <Button onClick={buscarPaciente}>Buscar</Button>
            </div>

            {pacienteExistente && (
              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between animate-scale-in">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                    {pacienteExistente.nombre[0]}{pacienteExistente.apellido[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-900">{pacienteExistente.nombre} {pacienteExistente.apellido}</p>
                    <p className="text-xs text-emerald-600">C.C. {pacienteExistente.cedula} · {pacienteExistente.edad} años · {pacienteExistente.sexo === 'M' ? 'Masculino' : 'Femenino'}</p>
                    {pacienteExistente.tipo_sangre && <p className="text-xs text-emerald-500 mt-0.5">Sangre: {pacienteExistente.tipo_sangre} {pacienteExistente.condicion_medica && `· ${pacienteExistente.condicion_medica}`}</p>}
                  </div>
                </div>
                <Check className="h-6 w-6 text-emerald-600" />
              </div>
            )}
          </Card>

          {/* New patient form or button */}
          {!pacienteExistente && (
            <Card glass padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-cobalt-500" /> {modoNuevo ? 'Datos del Nuevo Paciente' : 'O registre uno nuevo'}
                </h3>
                {!modoNuevo && (
                  <Button variant="outline" size="sm" onClick={() => setModoNuevo(true)} icon={<UserPlus className="h-3.5 w-3.5" />}>
                    Nuevo Paciente
                  </Button>
                )}
              </div>

              {modoNuevo && (
                <div className="space-y-4 animate-slide-up">
                  <div className="grid grid-cols-3 gap-3">
                    <Input label="Nombre *" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: María" />
                    <Input label="Apellido *" value={form.apellido} onChange={e => setForm({ ...form, apellido: e.target.value })} placeholder="Ej: García López" />
                    <Input label="Cédula *" value={form.cedula} onChange={e => setForm({ ...form, cedula: e.target.value })} placeholder="1098765432" />
                  </div>
                  <div className="grid grid-cols-4 gap-3">
                    <Input label="Edad *" type="number" value={form.edad} onChange={e => setForm({ ...form, edad: e.target.value })} placeholder="Años" />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-slate-700">Sexo *</label>
                      <div className="flex gap-1.5">
                        {(['M', 'F'] as const).map(s => (
                          <button key={s} onClick={() => setForm({ ...form, sexo: s })}
                            className={cn('flex-1 h-9 rounded-lg border text-sm font-medium transition-all cursor-pointer',
                              form.sexo === s ? 'bg-cobalt-50 border-cobalt-300 text-cobalt-700' : 'border-slate-300 text-slate-500 hover:bg-slate-50')}>
                            {s === 'M' ? 'M' : 'F'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Input label="Teléfono *" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })} leftIcon={<Phone className="h-3.5 w-3.5" />} placeholder="300 123 4567" />
                    <Input label="Tipo de Sangre" value={form.tipo_sangre} onChange={e => setForm({ ...form, tipo_sangre: e.target.value })} leftIcon={<Droplets className="h-3.5 w-3.5" />} placeholder="O+, A-, ..." />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} leftIcon={<Mail className="h-3.5 w-3.5" />} placeholder="correo@email.com" />
                    <Input label="Dirección" value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })} leftIcon={<MapPin className="h-3.5 w-3.5" />} placeholder="Calle 45 #12-30" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Input label="Condición Médica" value={form.condicion_medica} onChange={e => setForm({ ...form, condicion_medica: e.target.value })} leftIcon={<Heart className="h-3.5 w-3.5" />} placeholder="Diabetes, HTA..." />
                    <Input label="Alergias" value={form.alergias} onChange={e => setForm({ ...form, alergias: e.target.value })} leftIcon={<AlertCircle className="h-3.5 w-3.5" />} placeholder="Penicilina, Látex..." />
                  </div>
                </div>
              )}
            </Card>
          )}

          <div className="flex justify-end">
            <Button disabled={!canProceedToExams} onClick={() => setStep('examenes')} icon={<ChevronRight className="h-4 w-4" />}>
              Seleccionar Exámenes
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2 — Exam Selection */}
      {step === 'examenes' && (
        <div className="space-y-4 animate-slide-up">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <Input placeholder="Buscar examen por nombre, código o categoría..." value={searchExam}
                onChange={e => setSearchExam(e.target.value)} leftIcon={<Search className="h-4 w-4" />} />
            </div>
            <Button variant="outline" onClick={() => setStep('paciente')}>← Volver</Button>
          </div>

          {categorias.map(cat => (
            <div key={cat}>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">{cat}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {filteredExams.filter(e => e.categoria === cat).map(examen => {
                  const selected = selectedIds.includes(examen.id);
                  return (
                    <button key={examen.id} onClick={() => toggleExam(examen.id)}
                      className={cn(
                        'flex items-center gap-3 p-4 rounded-2xl border text-left transition-all duration-300 hover-zoom cursor-pointer group',
                        selected
                          ? 'bg-clinical-50/80 border-clinical-300 shadow-sm ring-1 ring-clinical-200'
                          : 'bg-white/80 border-slate-200 hover:border-clinical-300 hover:bg-white',
                      )}>
                      <div className={cn(
                        'h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-colors',
                        selected ? 'bg-cobalt-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-cobalt-100 group-hover:text-cobalt-600',
                      )}>
                        {selected ? <Check className="h-4 w-4" /> : <FlaskConical className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={cn('text-sm font-semibold', selected ? 'text-cobalt-900' : 'text-slate-900')}>{examen.nombre}</p>
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{examen.codigo}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">{examen.tipo_muestra} · {examen.tiempo_resultado}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn('text-sm font-bold', selected ? 'text-cobalt-600' : 'text-slate-900')}>{formatCurrency(examen.precio)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-cobalt-50 rounded-xl border border-cobalt-200 sticky bottom-0">
              <div>
                <p className="text-sm text-cobalt-700">{selectedIds.length} exámenes seleccionados</p>
                <p className="text-xl font-bold text-cobalt-900">{formatCurrency(total)}</p>
              </div>
              <Button onClick={() => setStep('resumen')} icon={<ChevronRight className="h-4 w-4" />}>
                Ver Resumen
              </Button>
            </div>
          )}
        </div>
      )}

      {/* STEP 3 — Summary + Confirm */}
      {step === 'resumen' && (
        <div className="space-y-4 animate-slide-up">
          {/* Patient Summary */}
          <Card className="p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Paciente</h3>
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-cobalt-100 flex items-center justify-center text-cobalt-700 font-bold text-lg">
                {(paciente?.nombre || '?')[0]}{(paciente?.apellido || '?')[0]}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{paciente?.nombre} {paciente?.apellido}</p>
                {pacienteExistente && <p className="text-xs text-slate-500">C.C. {pacienteExistente.cedula} · {pacienteExistente.edad} años</p>}
                {modoNuevo && <p className="text-xs text-cobalt-500 font-medium">Nuevo paciente — se registrará automáticamente</p>}
              </div>
            </div>
          </Card>

          {/* Exam List */}
          <Card className="p-5">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Exámenes Seleccionados</h3>
            <div className="divide-y divide-slate-100">
              {selectedExams.map(e => (
                <div key={e.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono font-bold text-cobalt-600 bg-cobalt-50 px-2 py-0.5 rounded">{e.codigo}</span>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{e.nombre}</p>
                      <p className="text-[11px] text-slate-400">{e.tipo_muestra} · {e.tiempo_resultado}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">{formatCurrency(e.precio)}</span>
                    <button onClick={() => toggleExam(e.id)} className="text-red-400 hover:text-red-600 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-4 mt-2 border-t-2 border-slate-900">
              <span className="text-base font-bold text-slate-900">TOTAL</span>
              <span className="text-xl font-bold text-cobalt-600">{formatCurrency(total)}</span>
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => setStep('examenes')}>← Modificar Exámenes</Button>
            <Button onClick={crearOrden} icon={<Check className="h-4 w-4" />} className="px-8">
              Confirmar y Crear Orden
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
