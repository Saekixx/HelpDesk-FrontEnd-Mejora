import { ConfirmStatusModal } from "@/components/ConfirmStatusModal";
import { SoftwareAsignadoInfo } from "./ReemplazarSoftwareModal";

interface LiberarSoftwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  software: SoftwareAsignadoInfo | null;
  isSubmitting?: boolean;
  onConfirm: (idSoftwareEquipos: number | string) => Promise<void> | void;
}

export function LiberarSoftwareModal({
  isOpen,
  onClose,
  software,
  isSubmitting = false,
  onConfirm,
}: LiberarSoftwareModalProps) {
  return (
    <ConfirmStatusModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`¿Liberar ${software?.nombre_software || "esta licencia"} del equipo?`}
      description="Se desvinculará esta licencia del equipo y se liberará el cupo disponible en el software."
      itemName={software?.nombre_software}
      itemSubInfo={
        software?.licencia_especifica
          ? `Clave: ${software.licencia_especifica}`
          : undefined
      }
      isActive={true}
      isLoading={isSubmitting}
      onConfirm={() => {
        if (software) {
          onConfirm(software.id_software_equipos);
        }
      }}
    />
  );
}
