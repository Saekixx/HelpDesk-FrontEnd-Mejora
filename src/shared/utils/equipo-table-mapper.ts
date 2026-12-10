import type {
  EquipoBackendItem,
  EquipoTableItem,
} from "@/types/equipo/equipo.type";

/**
 * Convierte un equipo del backend al view-model que consumen las tablas.
 * Se comparte entre las vistas de Administrador, Soporte y Cliente para que
 * todas muestren exactamente la misma información.
 */
export const mapEquipoToTableItem = (
  eq: EquipoBackendItem,
): EquipoTableItem => {
  const isAssigned = Boolean(eq.trabajador || eq.id_trabajador);
  const nombreTrabajador = eq.trabajador
    ? `${eq.trabajador.nombre} ${eq.trabajador.apellido}`.trim()
    : "Sin Asignar";

  const ubicacionParts = [
    eq.area?.nombre_area,
    eq.sucursal?.nombre_sucursal,
    eq.cliente?.nombre_principal,
  ].filter(Boolean);

  return {
    id_equipo: String(eq.id_equipo),
    tag: eq.nombre_equipo || `EQ-${eq.id_equipo}`,
    modelo_equipo: eq.marca
      ? `${eq.marca}${eq.tipo ? ` (${eq.tipo})` : ""}`
      : eq.tipo || "N/A",
    asignado_a: nombreTrabajador,
    detalles_asignacion:
      ubicacionParts.length > 0
        ? ubicacionParts.join(" · ")
        : "Sin ubicación",
    is_assigned: isAssigned,
    estado: (eq.estado || "Activo") as EquipoTableItem["estado"],
  };
};
