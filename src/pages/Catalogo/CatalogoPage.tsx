import { useEffect, useState } from 'react';
import { Search, Plus, Edit2, Trash2, Info, Check, X, FlaskConical, Save } from 'lucide-react';
import { Input } from '@/components/atoms/Input';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { Badge } from '@/components/atoms/Badge';
import { cn, formatCurrency } from '@/core/lib/utils';
import { toast } from '@/core/stores/toastStore';
import * as api from '@/core/services/api';
import type { Examen } from '@/core/types';

const emptyExam = {
  codigo: '', nombre: '', precio: 0, categoria: '', tipo_muestra: 'Sangre venosa',
  funcionamiento: '', valores_referencia: '', tiempo_resultado: '', activo: true,
};

export function CatalogoPage() {
  const [examenes, setExamenes] = useState<Examen[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Partial<Examen> | null>(null);
  const [viewExam, setViewExam] = useState<Examen | null>(null);

  useEffect(() => { api.getAllExamenes().then(setExamenes); }, []);

  const filtered = examenes.filter(e => {
    if (!e.activo) return false;
    const q = search.toLowerCase();
    return e.nombre.toLowerCase().includes(q) || e.codigo.toLowerCase().includes(q) || e.categoria.toLowerCase().includes(q);
  });

  const categorias = [...new Set(filtered.map(e => e.categoria))];

  function openNew() {
    setEditingExam({ ...emptyExam });
    setShowModal(true);
  }

  function openEdit(exam: Examen) {
    setEditingExam({ ...exam });
    setShowModal(true);
  }

  async function handleSave() {
    if (!editingExam?.nombre || !editingExam?.codigo || !editingExam?.precio) {
      toast.warning('Campos requeridos', 'Complete código, nombre y precio');
      return;
    }
    try {
      if (editingExam.id) {
        const updated = await api.actualizarExamen(editingExam.id, editingExam);
        setExamenes(prev => prev.map(e => e.id === updated.id ? updated : e));
        toast.success('Examen actualizado', editingExam.nombre);
      } else {
        const created = await api.crearExamen(editingExam as Omit<Examen, 'id'>);
        setExamenes(prev => [...prev, created]);
        toast.success('Examen creado', editingExam.nombre);
      }
      setShowModal(false);
      setEditingExam(null);
    } catch {
      toast.error('Error', 'No se pudo guardar el examen');
    }
  }

  async function handleDelete(exam: Examen) {
    try {
      await api.eliminarExamen(exam.id);
      setExamenes(prev => prev.map(e => e.id === exam.id ? { ...e, activo: false } : e));
      toast.success('Examen eliminado', exam.nombre);
    } catch {
      toast.error('Error', 'No se pudo eliminar');
    }
  }

  return (
    <div className="space-y-5 max-w-[1400px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Catálogo de Exámenes</h1>
          <p className="text-sm text-slate-500 mt-0.5">{filtered.length} exámenes disponibles</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openNew}>Agregar Examen</Button>
      </div>

      <div className="w-[450px]">
        <Input placeholder="Buscar por nombre, código o categoría..." leftIcon={<Search className="h-5 w-5" />}
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Exams grouped by category */}
      {categorias.map(cat => (
        <div key={cat}>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-clinical-400" />{cat}
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 glass mb-4 shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200">
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 whitespace-nowrap">Código</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 min-w-[200px]">Nombre</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500">Muestra</th>
                  <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500">Tiempo</th>
                  <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500">Precio</th>
                  <th className="text-center px-6 py-4 text-xs font-semibold text-slate-500 w-32">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.filter(e => e.categoria === cat).map(exam => (
                  <tr key={exam.id} className="row-hover bg-white/40">
                    <td className="px-6 py-4">
                      <span className="font-mono text-[13px] font-bold text-clinical-600 bg-clinical-50 px-2.5 py-1 rounded-md">{exam.codigo}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800 text-[15px]">{exam.nombre}</td>
                    <td className="px-6 py-4 text-[13px] text-slate-500">{exam.tipo_muestra}</td>
                    <td className="px-6 py-4 text-[13px] text-slate-500">{exam.tiempo_resultado}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900 text-[15px]">{formatCurrency(exam.precio)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => setViewExam(exam)} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-clinical-600 hover:bg-clinical-50 transition-colors cursor-pointer" title="Ver info">
                          <Info className="h-4 w-4" />
                        </button>
                        <button onClick={() => openEdit(exam)} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer" title="Editar">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(exam)} className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer" title="Eliminar">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* Create/Edit Modal */}
      {showModal && editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative glass-strong rounded-2xl shadow-modal w-full max-w-xl mx-4 animate-scale-in max-h-[90vh] overflow-y-auto border border-white/40">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-clinical-500" />
                {editingExam.id ? 'Editar Examen' : 'Nuevo Examen'}
              </h2>
              <button onClick={() => setShowModal(false)} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Código *" value={editingExam.codigo || ''} onChange={e => setEditingExam({ ...editingExam, codigo: e.target.value })} placeholder="Ej: QS-005" />
                <Input label="Nombre *" value={editingExam.nombre || ''} onChange={e => setEditingExam({ ...editingExam, nombre: e.target.value })} placeholder="Nombre del examen" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input label="Precio *" type="number" value={String(editingExam.precio || '')} onChange={e => setEditingExam({ ...editingExam, precio: parseInt(e.target.value) || 0 })} placeholder="25000" />
                <Input label="Categoría" value={editingExam.categoria || ''} onChange={e => setEditingExam({ ...editingExam, categoria: e.target.value })} placeholder="Ej: Hematología" />
                <Input label="Tipo de Muestra" value={editingExam.tipo_muestra || ''} onChange={e => setEditingExam({ ...editingExam, tipo_muestra: e.target.value })} placeholder="Sangre, Orina..." />
              </div>
              <Input label="Tiempo de Resultado" value={editingExam.tiempo_resultado || ''} onChange={e => setEditingExam({ ...editingExam, tiempo_resultado: e.target.value })} placeholder="Ej: 4 horas" />
              <div>
                <label className="text-sm font-medium text-slate-700 mb-1.5 block">Funcionamiento</label>
                <textarea value={editingExam.funcionamiento || ''} onChange={e => setEditingExam({ ...editingExam, funcionamiento: e.target.value })}
                  className="w-full h-24 px-3 py-2 text-[13px] text-slate-800 border border-slate-200/80 rounded-xl resize-none focus:outline-none focus:border-clinical-400 focus:ring-[3px] focus:ring-clinical-100 transition-all bg-white/80" />
              </div>
              <Input label="Valores de Referencia" value={editingExam.valores_referencia || ''} onChange={e => setEditingExam({ ...editingExam, valores_referencia: e.target.value })} placeholder="Ej: 70 - 100 mg/dL" />
            </div>
            <div className="flex items-center justify-end gap-2 p-5 border-t border-slate-100">
              <Button variant="outline" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave} icon={<Save className="h-4 w-4" />}>
                {editingExam.id ? 'Guardar Cambios' : 'Crear Examen'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* View Info Modal */}
      {viewExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setViewExam(null)} />
          <div className="relative glass-strong rounded-2xl shadow-modal w-full max-w-lg mx-4 animate-scale-in border border-white/40">
            <div className="p-6 border-b border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-clinical-600 bg-clinical-50 px-2 py-0.5 rounded font-bold">{viewExam.codigo}</span>
                  <h2 className="text-lg font-bold text-slate-900 mt-2">{viewExam.nombre}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="info">{viewExam.categoria}</Badge>
                    <Badge variant="outline">{viewExam.tipo_muestra}</Badge>
                    <Badge variant="outline">{viewExam.tiempo_resultado}</Badge>
                  </div>
                </div>
                <button onClick={() => setViewExam(null)} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"><X className="h-5 w-5" /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Funcionamiento</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{viewExam.funcionamiento}</p>
              </div>
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Valores de Referencia</h3>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-sm font-mono text-slate-800">{viewExam.valores_referencia}</p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-sm text-slate-500">Precio</span>
                <span className="text-xl font-bold text-clinical-600">{formatCurrency(viewExam.precio)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
