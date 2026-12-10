import { useAuth } from "@/context/useAuth";
import { CronogramaManager } from "@/components/cronograma/CronogramaManager";
import { CitasIdentityNotice } from "@/components/cronograma/CitasIdentityNotice";

/**
 * Cronograma de citas para el rol Soporte Remoto (backend: SOPORTE_TECNICO).
 *
 * Solo lectura: el técnico remoto consulta las citas derivadas por él
 * (`soporte_tecnico` = usuario del ticket) y no puede ejecutar transiciones
 * de estado ni editar la cita.
 */
export default function CronogramaPage() {
  const { user } = useAuth();
  const soporteTecnicoId = user?.id;

  if (!soporteTecnicoId) {
    return (
      <CitasIdentityNotice
        title="No se pudo identificar tu usuario de soporte técnico."
        description="Vuelve a iniciar sesión para consultar las citas que derivaste a soporte in-situ."
      />
    );
  }

  return (
    <CronogramaManager
      scope={{ soporte_tecnico: soporteTecnicoId }}
      readOnly
      description="Citas derivadas a soporte in-situ desde tus tickets. Solo consulta: el seguimiento de la visita lo gestiona el técnico asignado."
    />
  );
}
