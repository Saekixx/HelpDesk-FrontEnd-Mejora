import { HardwareManager } from "@/components/hardware/HardwareManager";

/**
 * Vista de Hardware del módulo Administrador. La lógica vive en
 * `HardwareManager`, compartido con el rol Soporte Remoto.
 */
export default function HardwarePage() {
  return <HardwareManager />;
}
