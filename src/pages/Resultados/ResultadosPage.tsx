import { useEffect, useState, useRef, useCallback } from 'react';
import {
  Search, Save, Printer, FileText, CheckCircle2,
  ChevronDown, AlertTriangle, Download,
} from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Card, CardHeader, CardTitle } from '@/components/molecules/Card';
import { Badge } from '@/components/atoms/Badge';
import { cn, formatCurrency, formatDate, formatDateTime } from '@/core/lib/utils';
import { toast } from '@/core/stores/toastStore';
import * as api from '@/core/services/api';
import type { Orden, Resultado, Examen } from '@/core/types';

export function ResultadosPage() {
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [search, setSearch] = useState('');
  const [selectedOrden, setSelectedOrden] = useState<Orden | null>(null);
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [formValues, setFormValues] = useState<Record<number, { valor: string; obs: string }>>({});
  const [showFactura, setShowFactura] = useState(false);
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    api.getOrdenes().then(setOrdenes);
  }, []);

  // Load results when an order is selected
  useEffect(() => {
    if (!selectedOrden) return;
    api.getResultados(selectedOrden.id).then(res => {
      setResultados(res);
      // Pre-fill form with existing results
      const init: Record<number, { valor: string; obs: string }> = {};
      selectedOrden.examenes?.forEach(oe => {
        const existing = res.find(r => r.examen_id === oe.examen_id);
        init[oe.examen_id] = {
          valor: existing?.valor_resultado || '',
          obs: existing?.observacion || '',
        };
      });
      setFormValues(init);
    });
  }, [selectedOrden]);

  // Only show orders with asistencia != 'pendiente'
  const elegibles = ordenes.filter(o => o.asistencia !== 'pendiente');
  const filtered = elegibles.filter(o => {
    const q = search.toLowerCase();
    return !q || o.paciente?.nombre.toLowerCase().includes(q) || o.paciente?.apellido?.toLowerCase().includes(q) || String(o.id).includes(q) || o.paciente?.cedula.includes(q);
  });

  function updateField(examenId: number, field: 'valor' | 'obs', value: string) {
    setFormValues(prev => ({
      ...prev,
      [examenId]: { ...prev[examenId], [field]: value },
    }));
  }

  // Tab/Enter keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent, examenId: number, fieldType: 'valor' | 'obs') => {
    if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      const examenIds = selectedOrden?.examenes?.map(oe => oe.examen_id) || [];
      const currentIdx = examenIds.indexOf(examenId);

      if (fieldType === 'valor') {
        // Move to observacion of same exam
        const obsInput = document.getElementById(`obs-${examenId}`);
        obsInput?.focus();
      } else {
        // Move to valor of next exam
        if (currentIdx < examenIds.length - 1) {
          const nextId = examenIds[currentIdx + 1];
          inputRefs.current[nextId]?.focus();
        }
      }
    }
  }, [selectedOrden]);

  async function guardarTodos() {
    if (!selectedOrden) return;
    try {
      for (const oe of selectedOrden.examenes || []) {
        const fv = formValues[oe.examen_id];
        if (!fv?.valor) continue;

        const existing = resultados.find(r => r.examen_id === oe.examen_id);
        if (existing) {
          await api.actualizarResultado(existing.id, {
            valor_resultado: fv.valor,
            observacion: fv.obs,
          });
        } else {
          await api.guardarResultado({
            orden_id: selectedOrden.id,
            examen_id: oe.examen_id,
            examen: oe.examen,
            valor_resultado: fv.valor,
            observacion: fv.obs,
          });
        }
      }
      // Refresh results
      const updated = await api.getResultados(selectedOrden.id);
      setResultados(updated);
      toast.success('Resultados guardados', `Orden #${selectedOrden.id} actualizada correctamente`);
    } catch {
      toast.error('Error', 'No se pudieron guardar los resultados');
    }
  }

  async function handlePrint() {
    if (!selectedOrden) return;
    try {
      await api.printPDF(selectedOrden.id);
      toast.success('Imprimiendo', 'El documento fue enviado a la impresora');
    } catch {
      toast.error('Error', 'No se pudo imprimir');
    }
  }

  return (
    <div className="space-y-5 max-w-[1600px]">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Resultados y Facturación</h1>
        <p className="text-sm text-slate-500 mt-0.5">Carga de resultados, validación e impresión de facturas</p>
      </div>

      <div className="flex gap-5 items-start">
        {/* Order List (Left) */}
        <div className="w-[400px] shrink-0 space-y-3">
          <Input placeholder="Buscar orden o paciente..."
            leftIcon={<Search className="h-5 w-5" />}
            value={search} onChange={e => setSearch(e.target.value)} />
          <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
            {filtered.map(orden => (
              <Card key={orden.id} hover padding="sm"
                onClick={() => setSelectedOrden(orden)}
                className={cn(selectedOrden?.id === orden.id && 'ring-2 ring-clinical-500 border-clinical-500', 'transition-all duration-300')}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs font-bold text-clinical-600">Orden #{orden.id}</span>
                  <Badge variant={orden.asistencia === 'finalizado' ? 'success' : 'info'} dot>
                    {orden.asistencia === 'finalizado' ? 'Finalizado' : 'En Proceso'}
                  </Badge>
                </div>
                <p className="text-sm font-medium text-slate-900">{orden.paciente?.nombre} {orden.paciente?.apellido}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {orden.examenes?.length} exámenes · {formatCurrency(orden.total)}
                </p>
              </Card>
            ))}
            {filtered.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-8">No hay órdenes elegibles</p>
            )}
          </div>
        </div>

        {/* Results Editor (Right) */}
        <div className="flex-1 min-w-0">
          {!selectedOrden ? (
            <Card glass className="flex items-center justify-center h-80">
              <div className="text-center">
                <ChevronDown className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">Seleccione una orden de la lista</p>
                <p className="text-xs text-slate-300 mt-1">Use Tab y Enter para navegar entre campos</p>
              </div>
            </Card>
          ) : (
            <Card glass padding="lg">
              <CardHeader>
                <div>
                  <CardTitle>Orden #{selectedOrden.id} — {selectedOrden.paciente?.nombre} {selectedOrden.paciente?.apellido}</CardTitle>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cédula: {selectedOrden.paciente?.cedula} · {formatDateTime(selectedOrden.fecha)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" icon={<FileText className="h-3.5 w-3.5" />}
                    onClick={() => setShowFactura(true)}>
                    Vista Previa
                  </Button>
                  <Button size="sm" icon={<Save className="h-3.5 w-3.5" />} onClick={guardarTodos}>
                    Guardar
                  </Button>
                </div>
              </CardHeader>

              {/* Dynamic Form */}
              <div className="space-y-3">
                {selectedOrden.examenes?.map((oe, idx) => {
                  const fv = formValues[oe.examen_id] || { valor: '', obs: '' };
                  const hasResult = !!fv.valor;

                  return (
                    <div key={oe.id}
                      className={cn(
                        'p-4 rounded-xl border transition-colors',
                        hasResult ? 'bg-emerald-50/30 border-emerald-200' : 'bg-white border-slate-200',
                      )}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] bg-clinical-50 text-clinical-600 px-1.5 py-0.5 rounded font-bold">
                            {oe.examen?.codigo}
                          </span>
                          <h4 className="text-sm font-semibold text-slate-900">{oe.examen?.nombre}</h4>
                        </div>
                        {hasResult && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      </div>

                      {/* Reference Values */}
                      <div className="mb-3 px-2.5 py-1.5 bg-slate-50 rounded-lg">
                        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-0.5">Referencia</p>
                        <p className="text-xs font-mono text-slate-600">{oe.examen?.valores_referencia}</p>
                      </div>

                      {/* Input Fields */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-medium text-slate-600 mb-1 block">Resultado</label>
                          <input
                            ref={el => { inputRefs.current[oe.examen_id] = el; }}
                            value={fv.valor}
                            onChange={e => updateField(oe.examen_id, 'valor', e.target.value)}
                            onKeyDown={e => handleKeyDown(e, oe.examen_id, 'valor')}
                            placeholder="Ingrese valor..."
                            tabIndex={idx * 2 + 1}
                            className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-2 focus:outline-clinical-500 focus:border-clinical-500 transition-colors"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-slate-600 mb-1 block">Observación</label>
                          <input
                            id={`obs-${oe.examen_id}`}
                            value={fv.obs}
                            onChange={e => updateField(oe.examen_id, 'obs', e.target.value)}
                            onKeyDown={e => handleKeyDown(e, oe.examen_id, 'obs')}
                            placeholder="Observaciones..."
                            tabIndex={idx * 2 + 2}
                            className="w-full h-9 px-3 text-sm border border-slate-300 rounded-lg focus:outline-2 focus:outline-clinical-500 focus:border-clinical-500 transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer Actions */}
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  {Object.values(formValues).filter(v => v.valor).length} / {selectedOrden.examenes?.length} resultados ingresados
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" icon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
                    Imprimir PDF
                  </Button>
                  <Button icon={<CheckCircle2 className="h-4 w-4" />} onClick={guardarTodos}>
                    Guardar y Validar
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Invoice Preview Modal */}
      {showFactura && selectedOrden && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowFactura(false)} />
          <div className="relative glass-strong rounded-2xl shadow-modal w-full max-w-xl mx-4 animate-scale-in max-h-[90vh] overflow-y-auto border border-white/40">
            {/* Invoice Header */}
            <div className="p-8 border-b border-slate-100">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">SGLC — Laboratorio Clínico</h2>
                  <p className="text-xs text-slate-400">NIT: 900.123.456-7 · Res: RES-2024-001234</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-clinical-600">FACTURA</p>
                  <p className="text-xs text-slate-400">Orden #{selectedOrden.id}</p>
                  <p className="text-xs text-slate-400">{formatDate(selectedOrden.fecha)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Paciente</p>
                  <p className="text-sm font-semibold text-slate-900">{selectedOrden.paciente?.nombre} {selectedOrden.paciente?.apellido}</p>
                  <p className="text-xs text-slate-500">C.C. {selectedOrden.paciente?.cedula}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Datos</p>
                  <p className="text-xs text-slate-600">{selectedOrden.paciente?.sexo === 'M' ? 'Masculino' : 'Femenino'} · {selectedOrden.paciente?.edad} años</p>
                  <p className="text-xs text-slate-600">Tel: {selectedOrden.paciente?.telefono}</p>
                </div>
              </div>
            </div>

            {/* Invoice Body — Exams + Results */}
            <div className="p-8">
              <table className="w-full text-sm mb-6">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs text-slate-500">
                    <th className="text-left pb-2">Examen</th>
                    <th className="text-left pb-2">Resultado</th>
                    <th className="text-right pb-2">Precio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedOrden.examenes?.map(oe => {
                    const fv = formValues[oe.examen_id];
                    return (
                      <tr key={oe.id}>
                        <td className="py-2.5">
                          <p className="font-medium text-slate-900">{oe.examen?.nombre}</p>
                          <p className="text-[10px] text-slate-400">Ref: {oe.examen?.valores_referencia}</p>
                        </td>
                        <td className="py-2.5">
                          {fv?.valor ? (
                            <div>
                              <p className="text-sm font-medium text-slate-900">{fv.valor}</p>
                              {fv.obs && <p className="text-[10px] text-slate-400 italic">{fv.obs}</p>}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-300 italic">Pendiente</span>
                          )}
                        </td>
                        <td className="py-2.5 text-right font-medium">{formatCurrency(oe.examen?.precio || 0)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-900">
                    <td colSpan={2} className="pt-3 text-right font-bold text-slate-900 text-base">TOTAL</td>
                    <td className="pt-3 text-right font-bold text-slate-900 text-base">{formatCurrency(selectedOrden.total)}</td>
                  </tr>
                </tfoot>
              </table>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <Button variant="outline" onClick={() => setShowFactura(false)}>Cerrar</Button>
                <Button variant="outline" icon={<Download className="h-4 w-4" />}
                  onClick={async () => {
                    await api.exportPDF(selectedOrden.id);
                    toast.success('PDF exportado', 'Archivo guardado correctamente');
                  }}>
                  Exportar PDF
                </Button>
                <Button icon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
                  Imprimir
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
