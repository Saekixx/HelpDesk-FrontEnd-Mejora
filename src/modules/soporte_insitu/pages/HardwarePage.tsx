import { useMemo } from "react";
import { HardwareManager } from "@/components/hardware/HardwareManager";
import { useAuth } from "@/context/useAuth";
import { GetHardwareParams } from "@/types/hardware/hardware.types";

/**
 * Hardware para el rol Soporte In Situ.
 *
 * Reutiliza `HardwareManager` (tabla, filtros en cascada, detalle/hoja de vida,
 * registro/edición y transición de estado) y aplica el alcance del usuario
 * autenticado cuando su sesión trae `id_cliente`, `id_sucursal` o `id_area`.
 */
export default function HardwarePage() {
  const { user } = useAuth();

  const initialParams = useMemo<GetHardwareParams | undefined>(() => {
    const params: GetHardwareParams = {};
    if (user?.id_cliente) params.id_cliente = user.id_cliente;
    if (user?.id_sucursal) params.id_sucursal = user.id_sucursal;
    if (user?.id_area) params.id_area = user.id_area;
    return Object.keys(params).length > 0 ? params : undefined;
  }, [user]);

  return (
    <HardwareManager
      initialParams={initialParams}
      category="PORTAL SOPORTE IN SITU > INVENTARIO DE HARDWARE"
      description="Consulta y gestiona los componentes físicos, su stock y las transiciones de estado del equipamiento."
    />
  );
}
