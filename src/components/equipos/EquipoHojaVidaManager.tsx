import { useState } from "react";
import { toast } from "sonner";
import {
  EquipoHojaVidaModal,
  type HojaVidaMode,
} from "@/components/equipos/EquipoHojaVidaModal";
import { MontarPiezaModal } from "@/components/equipos/MontarPiezaModal";
import {
  ReemplazarPiezaModal,
  type ComponenteActualInfo,
} from "@/components/equipos/ReemplazarPiezaModal";
import { AgregarSoftwareModal } from "@/components/equipos/AgregarSoftwareModal";
import {
  ReemplazarSoftwareModal,
  type SoftwareAsignadoInfo,
} from "@/components/equipos/ReemplazarSoftwareModal";
import { LiberarSoftwareModal } from "@/components/equipos/LiberarSoftwareModal";
import { LiberarPiezaModal } from "@/components/equipos/LiberarPiezaModal";
import { useEquipoMutations } from "@/hooks/equipo/useEquipoMutations";
import { useHardwareMutations } from "@/hooks/hardware/useHardwareMutations";
import { releaseSoftwareAssignment } from "@/services/software/software.service";
import { getMutationErrorMessage } from "@/lib/mutation-error";
import type { TransitionHardwareDTO } from "@/types/hardware/hardware.request";
import type {
  EquipoComponenteHardware,
  EquipoSoftwareAsignado,
} from "@/types/equipo/equipo.type";
import type {
  AsignarSoftwareStockDTO,
  MontarComponenteStockDTO,
  RegistrarAsignarSoftwareDTO,
  RegistrarInstalarComponenteDTO,
  RegistrarReemplazarComponenteDTO,
  RegistrarReemplazarSoftwareDTO,
  ReemplazarComponenteStockDTO,
  ReemplazarSoftwareStockDTO,
} from "@/types/equipo/equipo.requets.type";

export interface EquipoHojaVidaManagerProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  equipoNombre?: string;
  /** Sucursal del equipo; filtra el software disponible en stock. */
  sucursalId?: number | null;
  /**
   * Área del equipo (contexto del ticket/cita). Los sub-modales actuales de la
   * hoja de vida no la consumen, se conserva para trazabilidad del origen.
   */
  areaId?: number | null;
  /** `full` habilita las acciones de hardware/software; `readOnly` solo consulta. */
  mode?: HojaVidaMode;
  /** Se invoca después de cada mutación exitosa para refrescar la vista anfitriona. */
  onUpdated?: () => void;
}

/**
 * Orquestador de la Hoja de Vida del Equipo y sus sub-modales (montar/
 * reemplazar pieza, agregar/reemplazar/liberar software).
 *
 * Se reutiliza en el módulo de Equipos, en el detalle de ticket
 * (Administrador y Soporte Remoto) y en el detalle de citas (Administrador y
 * Soporte In-Situ), para no duplicar la lógica de mutaciones.
 */
export function EquipoHojaVidaManager({
  isOpen,
  onClose,
  equipoId,
  equipoNombre,
  sucursalId,
  mode = "full",
  onUpdated,
}: EquipoHojaVidaManagerProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [isReleasingSoftware, setIsReleasingSoftware] = useState(false);

  const [montarPiezaTarget, setMontarPiezaTarget] = useState<{
    equipoId: string;
    equipoNombre?: string;
  } | null>(null);

  const [reemplazarPiezaTarget, setReemplazarPiezaTarget] = useState<{
    equipoId: string;
    componente: ComponenteActualInfo;
  } | null>(null);

  const [liberarPiezaTarget, setLiberarPiezaTarget] =
    useState<ComponenteActualInfo | null>(null);

  const [agregarSoftwareTarget, setAgregarSoftwareTarget] = useState<{
    equipoId: string;
    sucursalId?: number | null;
    equipoNombre?: string;
  } | null>(null);

  const [reemplazarSoftwareTarget, setReemplazarSoftwareTarget] = useState<{
    equipoId: string;
    sucursalId?: number | null;
    software: SoftwareAsignadoInfo;
  } | null>(null);

  const [liberarSoftwareTarget, setLiberarSoftwareTarget] = useState<{
    equipoId: string;
    software: SoftwareAsignadoInfo;
  } | null>(null);

  const {
    montarComponenteStock,
    registrarInstalarComponente,
    reemplazarComponenteStock,
    registrarReemplazarComponente,
    asignarSoftwareStock,
    registrarAsignarSoftware,
    reemplazarSoftwareStock,
    registrarReemplazarSoftware,
    isSubmitting,
  } = useEquipoMutations();

  const {
    transicionHardware,
    isSubmitting: isLiberatingPieza,
  } = useHardwareMutations();

  const syncAfterMutation = () => {
    setRefreshKey((prev) => prev + 1);
    onUpdated?.();
  };

  const closeHojaVida = () => {
    setMontarPiezaTarget(null);
    setReemplazarPiezaTarget(null);
    setLiberarPiezaTarget(null);
    setAgregarSoftwareTarget(null);
    setReemplazarSoftwareTarget(null);
    setLiberarSoftwareTarget(null);
    onClose();
  };

  const toSoftwareInfo = (
    sw: EquipoSoftwareAsignado,
  ): SoftwareAsignadoInfo => ({
    id_software_equipos: sw.id_software_equipos,
    id_software: sw.id_software,
    nombre_software: sw.nombre_software,
    licencia_especifica: sw.licencia_asignada,
  });

  // --- HANDLERS HARDWARE ---
  const handleOpenMontarPieza = (id: number) => {
    if (mode !== "full") return;
    setMontarPiezaTarget({ equipoId: String(id), equipoNombre });
  };

  const handleConfirmMontarStock = async (
    idEquipo: number | string,
    data: MontarComponenteStockDTO,
  ) => {
    try {
      const res = await montarComponenteStock(idEquipo, data);
      toast.success(res?.message || "Componente montado exitosamente.");
      setMontarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo montar el componente."),
      );
    }
  };

  const handleConfirmRegistrarInstalar = async (
    idEquipo: number | string,
    data: RegistrarInstalarComponenteDTO,
  ) => {
    try {
      const res = await registrarInstalarComponente(idEquipo, data);
      toast.success(
        res?.message || "Componente registrado e instalado exitosamente.",
      );
      setMontarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(
          err,
          "No se pudo registrar e instalar el componente.",
        ),
      );
    }
  };

  const handleOpenReemplazarPieza = (
    id: number,
    comp: EquipoComponenteHardware,
  ) => {
    if (mode !== "full") return;
    setReemplazarPiezaTarget({
      equipoId: String(id),
      componente: {
        id_hardware: comp.id_hardware,
        marca_modelo: comp.marca_modelo,
        tipo_componente: comp.tipo_componente,
        numero_serie: comp.numero_serie,
      },
    });
  };

  const handleConfirmReemplazarStock = async (
    idEquipo: number | string,
    idHardwareActual: number | string,
    data: ReemplazarComponenteStockDTO,
  ) => {
    try {
      const res = await reemplazarComponenteStock(
        idEquipo,
        idHardwareActual,
        data,
      );
      toast.success(res?.message || "Componente reemplazado exitosamente.");
      setReemplazarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo reemplazar el componente."),
      );
    }
  };

  const handleConfirmRegistrarReemplazar = async (
    idEquipo: number | string,
    idHardwareActual: number | string,
    data: RegistrarReemplazarComponenteDTO,
  ) => {
    try {
      const res = await registrarReemplazarComponente(
        idEquipo,
        idHardwareActual,
        data,
      );
      toast.success(
        res?.message || "Componente registrado y reemplazado exitosamente.",
      );
      setReemplazarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(
          err,
          "No se pudo registrar y reemplazar el componente.",
        ),
      );
    }
  };

  const handleOpenLiberarPieza = (
    _id: number,
    comp: EquipoComponenteHardware,
  ) => {
    if (mode !== "full") return;
    setLiberarPiezaTarget({
      id_hardware: comp.id_hardware,
      marca_modelo: comp.marca_modelo,
      tipo_componente: comp.tipo_componente,
      numero_serie: comp.numero_serie,
    });
  };

  const handleConfirmLiberarPieza = async (
    idHardware: number | string,
    data: TransitionHardwareDTO,
  ) => {
    try {
      await transicionHardware(idHardware, data);
      toast.success("Componente liberado exitosamente.");
      setLiberarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo liberar el componente."),
      );
    }
  };

  // --- HANDLERS SOFTWARE ---
  const handleOpenAgregarSoftware = (id: number) => {
    if (mode !== "full") return;
    setAgregarSoftwareTarget({
      equipoId: String(id),
      sucursalId,
      equipoNombre,
    });
  };

  const handleConfirmAsignarSoftwareStock = async (
    idEquipo: number | string,
    data: AsignarSoftwareStockDTO,
  ) => {
    try {
      const res = await asignarSoftwareStock(idEquipo, data);
      toast.success(res?.message || "Software asignado exitosamente.");
      setAgregarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo asignar el software."),
      );
    }
  };

  const handleConfirmRegistrarAsignarSoftware = async (
    idEquipo: number | string,
    data: RegistrarAsignarSoftwareDTO,
  ) => {
    try {
      const res = await registrarAsignarSoftware(idEquipo, data);
      toast.success(
        res?.message || "Software registrado y asignado exitosamente.",
      );
      setAgregarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(
          err,
          "No se pudo registrar y asignar el software.",
        ),
      );
    }
  };

  const handleOpenCambiarLicencia = (
    id: number,
    sw: EquipoSoftwareAsignado,
  ) => {
    if (mode !== "full") return;
    setReemplazarSoftwareTarget({
      equipoId: String(id),
      sucursalId,
      software: toSoftwareInfo(sw),
    });
  };

  const handleConfirmReemplazarSoftwareStock = async (
    idEquipo: number | string,
    idSoftwareEquipos: number | string,
    data: ReemplazarSoftwareStockDTO,
  ) => {
    try {
      const res = await reemplazarSoftwareStock(
        idEquipo,
        idSoftwareEquipos,
        data,
      );
      toast.success(res?.message || "Licencia reemplazada exitosamente.");
      setReemplazarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo reemplazar la licencia."),
      );
    }
  };

  const handleConfirmRegistrarReemplazarSoftware = async (
    idEquipo: number | string,
    idSoftwareEquipos: number | string,
    data: RegistrarReemplazarSoftwareDTO,
  ) => {
    try {
      const res = await registrarReemplazarSoftware(
        idEquipo,
        idSoftwareEquipos,
        data,
      );
      toast.success(
        res?.message || "Software registrado y licencia reemplazada.",
      );
      setReemplazarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(
          err,
          "No se pudo registrar el software y reemplazar la licencia.",
        ),
      );
    }
  };

  const handleOpenLiberarSoftware = (
    id: number,
    sw: EquipoSoftwareAsignado,
  ) => {
    if (mode !== "full") return;
    setLiberarSoftwareTarget({
      equipoId: String(id),
      software: toSoftwareInfo(sw),
    });
  };

  const handleConfirmLiberarSoftware = async (
    idSoftwareEquipos: number | string,
  ) => {
    setIsReleasingSoftware(true);
    try {
      const msg = await releaseSoftwareAssignment(idSoftwareEquipos);
      toast.success(msg || "Licencia liberada exitosamente.");
      setLiberarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo liberar la licencia."),
      );
    } finally {
      setIsReleasingSoftware(false);
    }
  };

  return (
    <>
      <EquipoHojaVidaModal
        key={`${equipoId ?? "none"}-${refreshKey}`}
        isOpen={isOpen}
        onClose={closeHojaVida}
        equipoId={equipoId}
        mode={mode}
        onOpenMontarPieza={handleOpenMontarPieza}
        onOpenReemplazarPieza={handleOpenReemplazarPieza}
        onOpenLiberarPieza={handleOpenLiberarPieza}
        onOpenAgregarSoftware={handleOpenAgregarSoftware}
        onOpenCambiarLicencia={handleOpenCambiarLicencia}
        onOpenLiberarSoftware={handleOpenLiberarSoftware}
      />

      <MontarPiezaModal
        isOpen={Boolean(montarPiezaTarget)}
        onClose={() => setMontarPiezaTarget(null)}
        equipoId={montarPiezaTarget?.equipoId ?? null}
        equipoNombre={montarPiezaTarget?.equipoNombre}
        isSubmitting={isSubmitting}
        onMontarStock={handleConfirmMontarStock}
        onRegistrarInstalar={handleConfirmRegistrarInstalar}
      />

      <ReemplazarPiezaModal
        isOpen={Boolean(reemplazarPiezaTarget)}
        onClose={() => setReemplazarPiezaTarget(null)}
        equipoId={reemplazarPiezaTarget?.equipoId ?? null}
        componenteActual={reemplazarPiezaTarget?.componente ?? null}
        isSubmitting={isSubmitting}
        onReemplazarStock={handleConfirmReemplazarStock}
        onRegistrarReemplazar={handleConfirmRegistrarReemplazar}
      />

      <LiberarPiezaModal
        isOpen={Boolean(liberarPiezaTarget)}
        onClose={() => setLiberarPiezaTarget(null)}
        componente={liberarPiezaTarget}
        isSubmitting={isLiberatingPieza}
        onConfirm={handleConfirmLiberarPieza}
      />

      <AgregarSoftwareModal
        isOpen={Boolean(agregarSoftwareTarget)}
        onClose={() => setAgregarSoftwareTarget(null)}
        equipoId={agregarSoftwareTarget?.equipoId ?? null}
        sucursalId={agregarSoftwareTarget?.sucursalId}
        equipoNombre={agregarSoftwareTarget?.equipoNombre}
        isSubmitting={isSubmitting}
        onAsignarStock={handleConfirmAsignarSoftwareStock}
        onRegistrarAsignar={handleConfirmRegistrarAsignarSoftware}
      />

      <ReemplazarSoftwareModal
        isOpen={Boolean(reemplazarSoftwareTarget)}
        onClose={() => setReemplazarSoftwareTarget(null)}
        equipoId={reemplazarSoftwareTarget?.equipoId ?? null}
        sucursalId={reemplazarSoftwareTarget?.sucursalId}
        softwareActual={reemplazarSoftwareTarget?.software ?? null}
        isSubmitting={isSubmitting}
        onReemplazarStock={handleConfirmReemplazarSoftwareStock}
        onRegistrarReemplazar={handleConfirmRegistrarReemplazarSoftware}
      />

      <LiberarSoftwareModal
        isOpen={Boolean(liberarSoftwareTarget)}
        onClose={() => setLiberarSoftwareTarget(null)}
        software={liberarSoftwareTarget?.software ?? null}
        isSubmitting={isReleasingSoftware}
        onConfirm={handleConfirmLiberarSoftware}
      />
    </>
  );
}
