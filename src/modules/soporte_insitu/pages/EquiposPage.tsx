import { useMemo } from "react";
import { EquiposManager } from "@/components/equipos/EquiposManager";
import { useAuth } from "@/context/useAuth";
import { GetEquiposParams } from "@/types/equipo/equipo.type";

/**
 * Equipos para el rol Soporte In Situ.
 *
 * - Reutiliza `EquiposManager` (misma tabla, filtros, hoja de vida y
 *   sub-modales de hardware/software que Administrador y Soporte Remoto).
 * - No permite registrar equipos: `POST /equipos` está restringido a
 *   ADMINISTRADOR en el backend.
 * - Aplica el alcance del usuario autenticado cuando su sesión trae
 *   `id_cliente`, `id_sucursal` o `id_area`.
 */
export default function EquiposPage() {
  const { user } = useAuth();

  const initialParams = useMemo<GetEquiposParams | undefined>(() => {
    const params: GetEquiposParams = {};
    if (user?.id_cliente) params.id_cliente = user.id_cliente;
    if (user?.id_sucursal) params.id_sucursal = user.id_sucursal;
    if (user?.id_area) params.id_area = user.id_area;
    return Object.keys(params).length > 0 ? params : undefined;
  }, [user]);

  return (
    <EquiposManager
      initialParams={initialParams}
      canCreate={false}
      category="PORTAL SOPORTE IN SITU > INVENTARIO DE EQUIPOS"
      description="Consulta los equipos, su hoja de vida y gestiona el hardware y software instalado en cada uno."
    />
  );
}
