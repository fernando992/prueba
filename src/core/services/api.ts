import type {
  Paciente, Examen, Orden, Resultado,
  DashboardStats, IngresoSemanal, IngresoMensual,
  AfluenciaDiaria, TopExamen, EstadoAsistencia,
} from '@/core/types';
import {
  mockPacientes, mockExamenes, mockOrdenes, mockResultados,
  mockDashboardStats, mockIngresosSemanal, mockIngresosMensual,
  mockAfluencia, mockTopExamenes,
} from '@/core/data/mockData';

export interface ElectronAPI {
  getPacientes: () => Promise<Paciente[]>;
  getPaciente: (id: number) => Promise<Paciente | null>;
  crearPaciente: (data: Omit<Paciente, 'id'>) => Promise<Paciente>;
  actualizarPaciente: (id: number, data: Partial<Paciente>) => Promise<Paciente>;
  eliminarPaciente: (id: number) => Promise<void>;
  getExamenes: () => Promise<Examen[]>;
  crearExamen: (data: Omit<Examen, 'id'>) => Promise<Examen>;
  actualizarExamen: (id: number, data: Partial<Examen>) => Promise<Examen>;
  eliminarExamen: (id: number) => Promise<void>;
  getOrdenes: () => Promise<Orden[]>;
  getOrden: (id: number) => Promise<Orden | null>;
  crearOrden: (data: { paciente_id: number; examen_ids: number[] }) => Promise<Orden>;
  actualizarAsistencia: (id: number, asistencia: EstadoAsistencia) => Promise<Orden>;
  actualizarPago: (id: number, estado_pago: string) => Promise<Orden>;
  getResultados: (orden_id: number) => Promise<Resultado[]>;
  guardarResultado: (data: Omit<Resultado, 'id'>) => Promise<Resultado>;
  actualizarResultado: (id: number, data: Partial<Resultado>) => Promise<Resultado>;
  getDashboardStats: () => Promise<DashboardStats>;
  getIngresosSemanal: () => Promise<IngresoSemanal[]>;
  getIngresosMensual: () => Promise<IngresoMensual[]>;
  getAfluencia: () => Promise<AfluenciaDiaria[]>;
  getTopExamenes: () => Promise<TopExamen[]>;
  printPDF: (ordenId: number) => Promise<void>;
  exportPDF: (ordenId: number) => Promise<string>;
}

declare global { interface Window { electronAPI?: ElectronAPI; } }

function isElectron(): boolean { return !!window.electronAPI; }
function delay(ms = 150): Promise<void> { return new Promise(r => setTimeout(r, ms)); }

let _pacientes = [...mockPacientes];
let _examenes = [...mockExamenes];
let _ordenes = [...mockOrdenes];
let _resultados = [...mockResultados];
let _nextId = { p: 100, e: 100, o: 100, r: 100 };

// ── Pacientes ──
export async function getPacientes(): Promise<Paciente[]> {
  if (isElectron()) return window.electronAPI!.getPacientes();
  await delay(); return _pacientes;
}
export async function getPaciente(id: number): Promise<Paciente | null> {
  if (isElectron()) return window.electronAPI!.getPaciente(id);
  await delay(); return _pacientes.find(p => p.id === id) || null;
}
export async function crearPaciente(data: Omit<Paciente, 'id'>): Promise<Paciente> {
  if (isElectron()) return window.electronAPI!.crearPaciente(data);
  await delay();
  const nuevo: Paciente = { ...data, id: _nextId.p++ };
  _pacientes = [..._pacientes, nuevo];
  return nuevo;
}
export async function actualizarPaciente(id: number, data: Partial<Paciente>): Promise<Paciente> {
  if (isElectron()) return window.electronAPI!.actualizarPaciente(id, data);
  await delay();
  _pacientes = _pacientes.map(p => p.id === id ? { ...p, ...data } : p);
  return _pacientes.find(p => p.id === id)!;
}
export async function eliminarPaciente(id: number): Promise<void> {
  if (isElectron()) return window.electronAPI!.eliminarPaciente(id);
  await delay(); _pacientes = _pacientes.filter(p => p.id !== id);
}

// ── Exámenes ──
export async function getExamenes(): Promise<Examen[]> {
  if (isElectron()) return window.electronAPI!.getExamenes();
  await delay(); return _examenes.filter(e => e.activo);
}
export async function getAllExamenes(): Promise<Examen[]> {
  await delay(); return _examenes;
}
export async function crearExamen(data: Omit<Examen, 'id'>): Promise<Examen> {
  if (isElectron()) return window.electronAPI!.crearExamen(data);
  await delay();
  const nuevo: Examen = { ...data, id: _nextId.e++ };
  _examenes = [..._examenes, nuevo];
  return nuevo;
}
export async function actualizarExamen(id: number, data: Partial<Examen>): Promise<Examen> {
  if (isElectron()) return window.electronAPI!.actualizarExamen(id, data);
  await delay();
  _examenes = _examenes.map(e => e.id === id ? { ...e, ...data } : e);
  return _examenes.find(e => e.id === id)!;
}
export async function eliminarExamen(id: number): Promise<void> {
  if (isElectron()) return window.electronAPI!.eliminarExamen(id);
  await delay(); _examenes = _examenes.map(e => e.id === id ? { ...e, activo: false } : e);
}

// ── Órdenes ──
export async function getOrdenes(): Promise<Orden[]> {
  if (isElectron()) return window.electronAPI!.getOrdenes();
  await delay(); return _ordenes;
}
export async function crearOrden(data: { paciente_id: number; examen_ids: number[] }): Promise<Orden> {
  if (isElectron()) return window.electronAPI!.crearOrden(data);
  await delay();
  const paciente = _pacientes.find(p => p.id === data.paciente_id);
  const exams = _examenes.filter(e => data.examen_ids.includes(e.id));
  const total = exams.reduce((s, e) => s + e.precio, 0);
  const nueva: Orden = {
    id: _nextId.o++, paciente_id: data.paciente_id, paciente,
    fecha: new Date().toISOString(), total, estado_pago: 'pendiente', asistencia: 'pendiente',
    examenes: exams.map((e, i) => ({ id: Date.now() + i, orden_id: _nextId.o - 1, examen_id: e.id, examen: e })),
  };
  _ordenes = [nueva, ..._ordenes];
  return nueva;
}
export async function actualizarAsistencia(id: number, asistencia: EstadoAsistencia): Promise<Orden> {
  if (isElectron()) return window.electronAPI!.actualizarAsistencia(id, asistencia);
  await delay();
  _ordenes = _ordenes.map(o => o.id === id ? { ...o, asistencia } : o);
  return _ordenes.find(o => o.id === id)!;
}
export async function actualizarPago(id: number, estado_pago: string): Promise<Orden> {
  if (isElectron()) return window.electronAPI!.actualizarPago(id, estado_pago);
  await delay();
  _ordenes = _ordenes.map(o => o.id === id ? { ...o, estado_pago: estado_pago as Orden['estado_pago'] } : o);
  return _ordenes.find(o => o.id === id)!;
}

// ── Resultados ──
export async function getResultados(orden_id: number): Promise<Resultado[]> {
  if (isElectron()) return window.electronAPI!.getResultados(orden_id);
  await delay(); return _resultados.filter(r => r.orden_id === orden_id);
}
export async function guardarResultado(data: Omit<Resultado, 'id'>): Promise<Resultado> {
  if (isElectron()) return window.electronAPI!.guardarResultado(data);
  await delay();
  const nuevo: Resultado = { ...data, id: _nextId.r++ };
  _resultados = [..._resultados, nuevo];
  return nuevo;
}
export async function actualizarResultado(id: number, data: Partial<Resultado>): Promise<Resultado> {
  if (isElectron()) return window.electronAPI!.actualizarResultado(id, data);
  await delay();
  _resultados = _resultados.map(r => r.id === id ? { ...r, ...data } : r);
  return _resultados.find(r => r.id === id)!;
}

// ── Dashboard ──
export async function getDashboardStats(): Promise<DashboardStats> {
  if (isElectron()) return window.electronAPI!.getDashboardStats();
  await delay(80); return mockDashboardStats;
}
export async function getIngresosSemanal(): Promise<IngresoSemanal[]> {
  if (isElectron()) return window.electronAPI!.getIngresosSemanal();
  await delay(80); return mockIngresosSemanal;
}
export async function getIngresosMensual(): Promise<IngresoMensual[]> {
  if (isElectron()) return window.electronAPI!.getIngresosMensual();
  await delay(80); return mockIngresosMensual;
}
export async function getAfluencia(): Promise<AfluenciaDiaria[]> {
  if (isElectron()) return window.electronAPI!.getAfluencia();
  await delay(80); return mockAfluencia;
}
export async function getTopExamenes(): Promise<TopExamen[]> {
  if (isElectron()) return window.electronAPI!.getTopExamenes();
  await delay(80); return mockTopExamenes;
}

// ── Sistema ──
export async function printPDF(ordenId: number): Promise<void> {
  if (isElectron()) return window.electronAPI!.printPDF(ordenId);
  console.log('[Mock] printPDF:', ordenId); await delay();
}
export async function exportPDF(ordenId: number): Promise<string> {
  if (isElectron()) return window.electronAPI!.exportPDF(ordenId);
  console.log('[Mock] exportPDF:', ordenId); await delay();
  return `/exports/orden_${ordenId}.pdf`;
}
