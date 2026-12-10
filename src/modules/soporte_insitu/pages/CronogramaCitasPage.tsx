import { useAuth } from "@/context/useAuth";
import { CronogramaManager } from "@/components/cronograma/CronogramaManager";
import { CitasIdentityNotice } from "@/components/cronograma/CitasIdentityNotice";

/**
 * Cronograma de citas para el rol Soporte In-Situ.
 *
 * Reutiliza `CronogramaManager` (misma tabla, filtros, calendario, detalle y
 * transiciones que Administrador) y acota el listado a las citas asignadas al
 * técnico autenticado mediante el query param `soporte_insitu`.
 */
export default function CronogramaCitasPage() {
  const { user } = useAuth();
  const soporteInsituId = user?.id;

  if (!soporteInsituId) {
    return (
      <CitasIdentityNotice
        title="No se pudo identificar tu usuario de soporte in-situ."
        description="Vuelve a iniciar sesión para consultar las visitas técnicas que tienes asignadas."
      />
    );
  }

  return (
    <CronogramaManager
      scope={{ soporte_insitu: soporteInsituId }}
      allowHojaVida
      description="Visitas técnicas asignadas a tu usuario. Puedes gestionar el estado de cada cita según su avance."
    />
  );
}
