import type {
  Paciente, Examen, Orden, Resultado,
  DashboardStats, IngresoSemanal, IngresoMensual,
  AfluenciaDiaria, TopExamen,
} from '@/core/types';

// ── Pacientes ─────────────────────────────────────────
export const mockPacientes: Paciente[] = [
  { id: 1, cedula: '1098765432', nombre: 'María', apellido: 'García López', edad: 41, sexo: 'F', telefono: '3001234567', email: 'maria.garcia@email.com', direccion: 'Calle 45 #12-30, Bogotá', tipo_sangre: 'O+', condicion_medica: 'Hipertensión arterial controlada', alergias: 'Penicilina', fecha_registro: '2026-01-10T08:00:00' },
  { id: 2, cedula: '1023456789', nombre: 'Carlos', apellido: 'Rodríguez Martínez', edad: 36, sexo: 'M', telefono: '3109876543', email: 'carlos.rod@email.com', direccion: 'Carrera 7 #80-15, Bogotá', tipo_sangre: 'A+', condicion_medica: '', alergias: '', fecha_registro: '2026-02-14T09:30:00' },
  { id: 3, cedula: '1087654321', nombre: 'Valentina', apellido: 'Hernández Ruiz', edad: 16, sexo: 'F', telefono: '3201234567', tipo_sangre: 'B+', condicion_medica: 'Asma leve', alergias: '', fecha_registro: '2026-03-20T11:00:00' },
  { id: 4, cedula: '79876543', nombre: 'Jorge', apellido: 'Mendoza Parra', edad: 54, sexo: 'M', telefono: '3157654321', email: 'jorge.mendoza@email.com', direccion: 'Av. Boyacá #68-45', tipo_sangre: 'AB-', condicion_medica: 'Diabetes tipo 2, Hipercolesterolemia', alergias: 'Ibuprofeno, Látex', fecha_registro: '2026-01-05T07:00:00' },
  { id: 5, cedula: '456789012', nombre: 'Ana', apellido: 'Petrov Silva', edad: 31, sexo: 'F', telefono: '3004567890', email: 'ana.petrov@email.com', tipo_sangre: 'O-', condicion_medica: '', alergias: '', fecha_registro: '2026-04-01T08:30:00' },
  { id: 6, cedula: '52345678', nombre: 'Luis', apellido: 'Fernando Díaz', edad: 28, sexo: 'M', telefono: '3118765432', tipo_sangre: 'A-', condicion_medica: '', alergias: 'Sulfas', fecha_registro: '2026-04-15T10:00:00' },
  { id: 7, cedula: '1076543210', nombre: 'Camila', apellido: 'Torres Ríos', edad: 22, sexo: 'F', telefono: '3059876543', tipo_sangre: 'B-', condicion_medica: '', alergias: '', fecha_registro: '2026-04-20T09:00:00' },
  { id: 8, cedula: '80123456', nombre: 'Roberto', apellido: 'Sánchez Mora', edad: 63, sexo: 'M', telefono: '3142345678', email: 'roberto.sanchez@email.com', tipo_sangre: 'O+', condicion_medica: 'Artritis reumatoide, HTA', alergias: 'Aspirina', fecha_registro: '2026-03-01T07:30:00' },
];

// ── Exámenes ──────────────────────────────────────────
export const mockExamenes: Examen[] = [
  { id: 1, codigo: 'HEM-001', nombre: 'Hemograma Completo', precio: 25000, categoria: 'Hematología', tipo_muestra: 'Sangre venosa', funcionamiento: 'Análisis cuantitativo y cualitativo de los componentes celulares de la sangre: glóbulos rojos, blancos, plaquetas, hemoglobina y hematocrito. Se realiza mediante citometría de flujo automatizada.', valores_referencia: 'Hemoglobina: 12-17 g/dL | Leucocitos: 4500-11000/µL | Plaquetas: 150000-400000/µL', tiempo_resultado: '4 horas', activo: true },
  { id: 2, codigo: 'QS-001', nombre: 'Glucosa en Ayunas', precio: 12000, categoria: 'Química Sanguínea', tipo_muestra: 'Sangre venosa', funcionamiento: 'Medición de la concentración de glucosa en sangre venosa tras ayuno de 8-12 horas. Método enzimático (glucosa oxidasa). Fundamental para diagnóstico de diabetes.', valores_referencia: '70 - 100 mg/dL', tiempo_resultado: '2 horas', activo: true },
  { id: 3, codigo: 'QS-002', nombre: 'Perfil Lipídico', precio: 45000, categoria: 'Química Sanguínea', tipo_muestra: 'Sangre venosa', funcionamiento: 'Panel completo: colesterol total, triglicéridos, HDL, LDL y VLDL. Evalúa riesgo cardiovascular.', valores_referencia: 'Colesterol: <200 | Triglicéridos: <150 | HDL: >40 | LDL: <100 mg/dL', tiempo_resultado: '6 horas', activo: true },
  { id: 4, codigo: 'URO-001', nombre: 'Uroanálisis Completo', precio: 15000, categoria: 'Uroanálisis', tipo_muestra: 'Orina', funcionamiento: 'Análisis físico (color, aspecto, densidad), químico (pH, proteínas, glucosa, sangre) y microscópico de muestra de orina.', valores_referencia: 'pH: 4.5-8.0 | Densidad: 1.005-1.030 | Proteínas: Negativo', tiempo_resultado: '3 horas', activo: true },
  { id: 5, codigo: 'HOR-001', nombre: 'TSH (Tirotropina)', precio: 35000, categoria: 'Hormonas', tipo_muestra: 'Sangre venosa', funcionamiento: 'Medición por quimioluminiscencia de la hormona estimulante de tiroides. Screening primario para disfunción tiroidea.', valores_referencia: '0.4 - 4.0 mUI/L', tiempo_resultado: '24 horas', activo: true },
  { id: 6, codigo: 'QS-003', nombre: 'Creatinina Sérica', precio: 10000, categoria: 'Química Sanguínea', tipo_muestra: 'Sangre venosa', funcionamiento: 'Determinación de creatinina en suero por método de Jaffé cinético. Indicador de función renal glomerular.', valores_referencia: 'H: 0.7-1.3 mg/dL | M: 0.6-1.1 mg/dL', tiempo_resultado: '2 horas', activo: true },
  { id: 7, codigo: 'HEM-002', nombre: 'VSG (Sed. Globular)', precio: 8000, categoria: 'Hematología', tipo_muestra: 'Sangre venosa', funcionamiento: 'Velocidad de sedimentación globular por método de Westergren. Marcador inespecífico de inflamación.', valores_referencia: 'H: 0-15 mm/h | M: 0-20 mm/h', tiempo_resultado: '1 hora', activo: true },
  { id: 8, codigo: 'QS-004', nombre: 'Ácido Úrico', precio: 12000, categoria: 'Química Sanguínea', tipo_muestra: 'Sangre venosa', funcionamiento: 'Medición enzimática del ácido úrico sérico. Diagnóstico de gota y monitoreo de hiperuricemia.', valores_referencia: 'H: 3.5-7.0 mg/dL | M: 2.5-6.0 mg/dL', tiempo_resultado: '2 horas', activo: true },
  { id: 9, codigo: 'INM-001', nombre: 'PCR (Prot. C Reactiva)', precio: 18000, categoria: 'Inmunología', tipo_muestra: 'Sangre venosa', funcionamiento: 'Cuantificación de proteína C reactiva ultrasensible. Marcador de inflamación aguda y riesgo cardiovascular.', valores_referencia: '<5.0 mg/L', tiempo_resultado: '3 horas', activo: true },
  { id: 10, codigo: 'HEM-003', nombre: 'Tiempo de Protrombina', precio: 20000, categoria: 'Hematología', tipo_muestra: 'Sangre venosa', funcionamiento: 'Evaluación de la vía extrínseca de coagulación. Se expresa en segundos e INR.', valores_referencia: 'TP: 11-13.5 seg | INR: 0.8-1.2', tiempo_resultado: '2 horas', activo: true },
];

// ── Órdenes ───────────────────────────────────────────
export const mockOrdenes: Orden[] = [
  { id: 1, paciente_id: 1, paciente: mockPacientes[0], fecha: '2026-05-06T07:45:00', total: 82000, estado_pago: 'pagado', asistencia: 'en_proceso',
    examenes: [
      { id: 1, orden_id: 1, examen_id: 1, examen: mockExamenes[0] },
      { id: 2, orden_id: 1, examen_id: 2, examen: mockExamenes[1] },
      { id: 3, orden_id: 1, examen_id: 3, examen: mockExamenes[2] },
    ] },
  { id: 2, paciente_id: 2, paciente: mockPacientes[1], fecha: '2026-05-06T09:15:00', total: 47000, estado_pago: 'pendiente', asistencia: 'pendiente',
    examenes: [
      { id: 4, orden_id: 2, examen_id: 5, examen: mockExamenes[4] },
      { id: 5, orden_id: 2, examen_id: 2, examen: mockExamenes[1] },
    ] },
  { id: 3, paciente_id: 4, paciente: mockPacientes[3], fecha: '2026-05-06T08:00:00', total: 100000, estado_pago: 'pagado', asistencia: 'finalizado',
    examenes: [
      { id: 6, orden_id: 3, examen_id: 1, examen: mockExamenes[0] },
      { id: 7, orden_id: 3, examen_id: 3, examen: mockExamenes[2] },
      { id: 8, orden_id: 3, examen_id: 6, examen: mockExamenes[5] },
      { id: 9, orden_id: 3, examen_id: 9, examen: mockExamenes[8] },
    ] },
  { id: 4, paciente_id: 5, paciente: mockPacientes[4], fecha: '2026-05-06T10:00:00', total: 40000, estado_pago: 'parcial', asistencia: 'pendiente',
    examenes: [
      { id: 10, orden_id: 4, examen_id: 1, examen: mockExamenes[0] },
      { id: 11, orden_id: 4, examen_id: 4, examen: mockExamenes[3] },
    ] },
  { id: 5, paciente_id: 3, paciente: mockPacientes[2], fecha: '2026-05-06T11:30:00', total: 25000, estado_pago: 'pagado', asistencia: 'finalizado',
    examenes: [
      { id: 12, orden_id: 5, examen_id: 1, examen: mockExamenes[0] },
    ] },
];

// ── Resultados ────────────────────────────────────────
export const mockResultados: Resultado[] = [
  { id: 1, orden_id: 3, examen_id: 1, examen: mockExamenes[0], valor_resultado: 'Hb: 15.2 g/dL | Leu: 7800/µL | Plaq: 285000/µL', observacion: 'Valores normales.' },
  { id: 2, orden_id: 3, examen_id: 3, examen: mockExamenes[2], valor_resultado: 'Col: 245 | Trig: 180 | HDL: 38 | LDL: 140 mg/dL', observacion: 'Colesterol y LDL elevados.' },
  { id: 3, orden_id: 3, examen_id: 6, examen: mockExamenes[5], valor_resultado: '1.1 mg/dL', observacion: 'Función renal normal.' },
  { id: 4, orden_id: 3, examen_id: 9, examen: mockExamenes[8], valor_resultado: '3.2 mg/L', observacion: 'Sin inflamación aguda.' },
  { id: 5, orden_id: 5, examen_id: 1, examen: mockExamenes[0], valor_resultado: 'Hb: 13.8 g/dL | Leu: 6200/µL | Plaq: 310000/µL', observacion: 'Normal para la edad.' },
];

// ── Dashboard Data ────────────────────────────────────
export const mockDashboardStats: DashboardStats = { totalIngresosHoy: 294000, pacientesAtendidosHoy: 5, examenesPendientes: 7 };
export const mockIngresosSemanal: IngresoSemanal[] = [
  { dia: 'Lun', ingresos: 380000 }, { dia: 'Mar', ingresos: 520000 }, { dia: 'Mié', ingresos: 290000 },
  { dia: 'Jue', ingresos: 610000 }, { dia: 'Vie', ingresos: 294000 }, { dia: 'Sáb', ingresos: 180000 },
];
export const mockIngresosMensual: IngresoMensual[] = [
  { mes: 'Ene', ingresos: 8500000 }, { mes: 'Feb', ingresos: 7200000 }, { mes: 'Mar', ingresos: 9800000 },
  { mes: 'Abr', ingresos: 10500000 }, { mes: 'May', ingresos: 4690000 },
];
export const mockAfluencia: AfluenciaDiaria[] = [
  { dia: 'Lun', pacientes: 14 }, { dia: 'Mar', pacientes: 19 }, { dia: 'Mié', pacientes: 11 },
  { dia: 'Jue', pacientes: 22 }, { dia: 'Vie', pacientes: 8 }, { dia: 'Sáb', pacientes: 6 },
];
export const mockTopExamenes: TopExamen[] = [
  { nombre: 'Hemograma', cantidad: 42 }, { nombre: 'Glucosa', cantidad: 38 }, { nombre: 'Perfil Lipídico', cantidad: 31 },
  { nombre: 'Uroanálisis', cantidad: 24 }, { nombre: 'TSH', cantidad: 19 },
];
