import { EquiposManager } from "@/components/equipos/EquiposManager";

/**
 * Vista de Equipos del módulo Administrador. La lógica vive en
 * `EquiposManager`, compartido con el rol Soporte Remoto.
 */
export default function EquiposPage() {
  return <EquiposManager canCreate />;
}
