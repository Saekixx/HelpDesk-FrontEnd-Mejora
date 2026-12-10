import { CronogramaManager } from "@/components/cronograma/CronogramaManager";

/**
 * Cronograma de citas del módulo Administrador. La lógica vive en
 * `CronogramaManager`, compartido con el rol Soporte In Situ.
 */
export default function CronogramaCitasPage() {
  return <CronogramaManager allowHojaVida />;
}
