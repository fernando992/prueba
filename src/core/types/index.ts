/* ============================================
   SGLC — Core Type Definitions
   Aligned with SQLite schema (via IPC)
   ============================================ */

// ── Pacientes ─────────────────────────────────────────
export interface Paciente {
  id: number;
  cedula: string;
  nombre: string;
  apellido: string;
  edad: number;
  sexo: 'M' | 'F';
  telefono: string;
  email?: string;
  direccion?: string;
  tipo_sangre?: string;
  condicion_medica?: string;
  alergias?: string;
  fecha_registro: string;
}

// ── Exámenes (Catálogo) ───────────────────────────────
export interface Examen {
  id: number;
  codigo: string;
  nombre: string;
  precio: number;
  categoria: string;
  tipo_muestra: string;
  funcionamiento: string;
  valores_referencia: string;
  tiempo_resultado: string;
  activo: boolean;
}

// ── Órdenes ───────────────────────────────────────────
export type EstadoPago = 'pendiente' | 'pagado' | 'parcial';
export type EstadoAsistencia = 'pendiente' | 'en_proceso' | 'finalizado';

export interface Orden {
  id: number;
  paciente_id: number;
  paciente?: Paciente;
  fecha: string;
  total: number;
  estado_pago: EstadoPago;
  asistencia: EstadoAsistencia;
  examenes?: OrdenExamen[];
}

export interface OrdenExamen {
  id: number;
  orden_id: number;
  examen_id: number;
  examen?: Examen;
}

// ── Resultados ────────────────────────────────────────
export interface Resultado {
  id: number;
  orden_id: number;
  examen_id: number;
  examen?: Examen;
  valor_resultado: string;
  observacion: string;
}

// ── Dashboard Stats ───────────────────────────────────
export interface DashboardStats {
  totalIngresosHoy: number;
  pacientesAtendidosHoy: number;
  examenesPendientes: number;
}

export interface IngresoSemanal {
  dia: string;
  ingresos: number;
}

export interface IngresoMensual {
  mes: string;
  ingresos: number;
}

export interface AfluenciaDiaria {
  dia: string;
  pacientes: number;
}

export interface TopExamen {
  nombre: string;
  cantidad: number;
}

// ── Toast ─────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}
