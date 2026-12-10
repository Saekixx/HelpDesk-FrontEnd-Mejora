import { SoftwareManager } from "@/components/software/SoftwareManager";

/**
 * Vista de Software del módulo Administrador. La lógica vive en
 * `SoftwareManager`, compartido con el rol Soporte Remoto.
 */
export default function SoftwarePage() {
  return <SoftwareManager />;
}
