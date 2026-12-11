import type {
  AlertaCampoItem,
  InsituDashboardData,
  SedeMapaItem,
  SemanaCampoDiaItem,
  VisitaHoyItem,
} from "../types/dashboard/insituDashboard.types";

// Mock data de "Mis visitas de hoy": tarjetas directas de visitas programadas del día
const visitasHoy: VisitaHoyItem[] = [
  {
    id_cita: 911,
    id_ticket: 1052,
    pin: "K7Q2XD",
    asunto: "Cambio de pantalla en laptop de recepción",
    franja_horaria: "08:00-10:00",
    cliente_nombre: "Clínica San Lucas",
    sucursal_nombre: "Consultorios Norte",
    zona_nombre: "Lima Norte",
    equipo_codigo: "LT-CLI-05",
    equipo_modelo: "Lenovo ThinkPad E14",
    estado_cita: "Completada",
    estado_ticket: "Cerrado",
  },
  {
    id_cita: 912,
    id_ticket: 1053,
    pin: "M4P8VF",
    asunto: "Punto de red sin conectividad en piso 2",
    franja_horaria: "10:30-12:30",
    cliente_nombre: "Supermercados Andina",
    sucursal_nombre: "Tienda Los Olivos",
    zona_nombre: "Lima Norte",
    equipo_codigo: "SW-AND-03",
    equipo_modelo: "Cisco Catalyst 2960",
    estado_cita: "En_Camino",
    estado_ticket: "Derivado_InSitu",
  },
  {
    id_cita: 913,
    id_ticket: 1054,
    pin: "T9H3NB",
    asunto: "Impresora térmica no imprime comprobantes",
    franja_horaria: "13:00-15:00",
    cliente_nombre: "Supermercados Andina",
    sucursal_nombre: "Tienda Los Olivos",
    zona_nombre: "Lima Norte",
    equipo_codigo: "IMP-AND-11",
    equipo_modelo: "Epson TM-T20III",
    estado_cita: "Pendiente",
    estado_ticket: "Derivado_InSitu",
  },
  {
    id_cita: 914,
    id_ticket: 1055,
    pin: "R2W6ZC",
    asunto: "Mantenimiento correctivo de estación de despacho",
    franja_horaria: "14:00-16:00",
    cliente_nombre: "Logística Transandina",
    sucursal_nombre: "Hub Callao",
    zona_nombre: "Callao",
    equipo_codigo: "PC-LOG-07",
    equipo_modelo: "HP EliteDesk 800 G6",
    estado_cita: "Pendiente",
    estado_ticket: "Derivado_InSitu",
  },
  {
    id_cita: 915,
    id_ticket: 1056,
    pin: "B5N8LV",
    asunto: "Instalación de lector de código de barras",
    franja_horaria: "16:30-18:00",
    cliente_nombre: "Distribuidora Pacífico",
    sucursal_nombre: "Almacén Puente Piedra",
    zona_nombre: "Lima Norte",
    equipo_codigo: "PC-DIS-02",
    equipo_modelo: "Dell OptiPlex 3000",
    estado_cita: "Pendiente",
    estado_ticket: "Derivado_InSitu",
  },
];

// Datos base de las sedes (coordenadas aproximadas de Lima Norte y Callao).
// `franja_horaria`, `visitas_count` y `tickets_pins` se derivan de `visitasHoy`.
type SedeBase = Omit<
  SedeMapaItem,
  "franja_horaria" | "visitas_count" | "tickets_pins"
>;

const sedesBase: SedeBase[] = [
  {
    id_sucursal: 21,
    nombre_sucursal: "Consultorios Norte",
    cliente_nombre: "Clínica San Lucas",
    zona_nombre: "Lima Norte",
    direccion: "Av. Túpac Amaru 1450, Comas",
    encargado: "Dra. Patricia Vargas",
    telefono: "987 456 120",
    latitud: -11.9372,
    longitud: -77.0585,
  },
  {
    id_sucursal: 22,
    nombre_sucursal: "Tienda Los Olivos",
    cliente_nombre: "Supermercados Andina",
    zona_nombre: "Lima Norte",
    direccion: "Av. Alfredo Mendiola 3698, Los Olivos",
    encargado: "Luis Calderón",
    telefono: "964 218 305",
    latitud: -11.9895,
    longitud: -77.0721,
  },
  {
    id_sucursal: 23,
    nombre_sucursal: "Hub Callao",
    cliente_nombre: "Logística Transandina",
    zona_nombre: "Callao",
    direccion: "Av. Néstor Gambetta 5120, Callao",
    encargado: "Rosa Mendoza",
    telefono: "951 774 832",
    latitud: -12.0214,
    longitud: -77.1136,
  },
  {
    id_sucursal: 24,
    nombre_sucursal: "Almacén Puente Piedra",
    cliente_nombre: "Distribuidora Pacífico",
    zona_nombre: "Lima Norte",
    direccion: "Av. Panamericana Norte Km 28, Puente Piedra",
    encargado: "Hugo Salazar",
    telefono: "978 603 441",
    latitud: -11.8689,
    longitud: -77.0741,
  },
];

// Hora de inicio ("08:00") y fin ("10:00") de una franja "08:00-10:00"
const separarFranja = (franja: string): [string, string] => {
  const [inicio, fin] = franja.split("-");
  return [inicio, fin];
};

// Arma la sede para el mapa a partir de sus visitas del día (orden cronológico por franja)
const construirSedeMapa = (sede: SedeBase): SedeMapaItem => {
  const visitasSede = visitasHoy
    .filter((visita) => visita.sucursal_nombre === sede.nombre_sucursal)
    .sort((a, b) => a.franja_horaria.localeCompare(b.franja_horaria));

  const inicio = separarFranja(visitasSede[0].franja_horaria)[0];
  const fin = separarFranja(
    visitasSede[visitasSede.length - 1].franja_horaria,
  )[1];

  return {
    ...sede,
    franja_horaria: `${inicio}-${fin}`,
    visitas_count: visitasSede.length,
    tickets_pins: visitasSede.map((visita) => visita.pin),
  };
};

const sedesMapa: SedeMapaItem[] = sedesBase.map(construirSedeMapa);

// Mock data de "Alertas de campo" (repuestos pendientes, nuevas derivaciones, repuestos listos)
const alertasCampo: AlertaCampoItem[] = [
  {
    id_alerta: 501,
    id_ticket: 1036,
    pin: "H7W6YD",
    titulo: "Servidor de archivos con alta latencia en disco",
    detalle_equipo: "SRV-CON-01 · Dell PowerEdge T350",
    estado_badge_texto: "En espera de repuesto",
    tono: "naranja",
    meta_izquierda: "Disco SAS 1.2 TB",
    meta_derecha: "Llega en 2 días",
  },
  {
    id_alerta: 502,
    id_ticket: 1060,
    pin: "N6C1RJ",
    titulo: "Monitor sin señal por HDMI",
    detalle_equipo: "MON-CLI-09 · Samsung S24C",
    estado_badge_texto: "Nueva derivación",
    tono: "ambar",
    meta_izquierda: "Clínica San Lucas",
    meta_derecha: "Derivado hace 40 min",
  },
  {
    id_alerta: 503,
    id_ticket: 1049,
    pin: "F8L3TS",
    titulo: "Multifuncional con cabezal de impresión dañado",
    detalle_equipo: "IMP-RET-02 · Epson EcoTank L6270",
    estado_badge_texto: "Repuesto recibido",
    tono: "esmeralda",
    meta_izquierda: "Cabezal de impresión listo",
    meta_derecha: "Programar visita",
  },
];

// Días ya cerrados de la semana (Lun-Jue) y fines de semana; el viernes (hoy) se deriva de `visitasHoy`
const citasHoyCompletadas = visitasHoy.filter(
  (visita) => visita.estado_cita === "Completada",
).length;

const diasSemana: SemanaCampoDiaItem[] = [
  { dia: "Lun", programadas: 4, completadas: 4 },
  { dia: "Mar", programadas: 5, completadas: 4 },
  { dia: "Mié", programadas: 3, completadas: 3 },
  { dia: "Jue", programadas: 4, completadas: 3 },
  {
    dia: "Vie",
    programadas: visitasHoy.length,
    completadas: citasHoyCompletadas,
  },
  { dia: "Sáb", programadas: 2, completadas: 0 },
  { dia: "Dom", programadas: 0, completadas: 0 },
];

// Valores que no se pueden derivar de las listas de arriba (vienen del backend en la versión real)
const DERIVADOS_INSITU_COUNT = 6;
const EN_ESPERA_REPUESTO_COUNT = 2;
const EN_ESPERA_REPUESTO_SEMANA = 3;
const COMPLETADAS_SEMANA_DELTA = 3;

const sumarPor = (
  items: SemanaCampoDiaItem[],
  campo: "programadas" | "completadas",
): number => items.reduce((total, item) => total + item[campo], 0);

export const insituDashboardMockData: InsituDashboardData = {
  perfil: {
    nombre_completo: "Sara Gutiérrez",
    zona_principal: "Zona Norte",
  },
  // Los KPIs del día se derivan de las visitas y sedes para que siempre cuadren con lo mostrado
  kpis: {
    visitas_programadas_hoy: visitasHoy.length,
    sucursales_hoy: sedesMapa.length,
    ruta_resumen: "Lima Norte → Hub Callao",
    tickets_derivados_asignados:
      DERIVADOS_INSITU_COUNT + EN_ESPERA_REPUESTO_COUNT,
    derivados_insitu_count: DERIVADOS_INSITU_COUNT,
    en_espera_repuesto_count: EN_ESPERA_REPUESTO_COUNT,
    citas_completadas_hoy: citasHoyCompletadas,
    completadas_semana_delta: COMPLETADAS_SEMANA_DELTA,
  },
  visitas_hoy: visitasHoy,
  sedes_mapa: sedesMapa,
  alertas_campo: alertasCampo,
  semana_campo: {
    completadas_semana: sumarPor(diasSemana, "completadas"),
    programadas_semana: sumarPor(diasSemana, "programadas"),
    en_espera_repuesto_semana: EN_ESPERA_REPUESTO_SEMANA,
    dias: diasSemana,
  },
};
