import { SoftwareManager } from "@/components/software/SoftwareManager";

/**
 * Software para el rol Soporte Remoto.
 *
 * Reutiliza `SoftwareManager` (tabla, filtros, detalle, bóveda de licencias y
 * mutaciones). El endpoint `GET /software` no expone filtros por
 * cliente/sucursal/área, por lo que no se envía un alcance que el backend
 * ignoraría.
 */
export default function SoftwarePage() {
  return (
    <SoftwareManager
      category="PORTAL DE SOPORTE > SOFTWARE & LICENCIAMIENTO"
      description="Consulta los lotes de software, sus licencias disponibles y administra las asignaciones a equipos."
    />
  );
}
