import { useState } from "react";
import {
  crearEquipo,
  asignarEquipo,
  liberarEquipo,
  toggleEquipoEstado,
  montarComponenteStock,
  registrarInstalarComponente,
  reemplazarComponenteStock,
  registrarReemplazarComponente,
  asignarSoftwareStock,
  registrarAsignarSoftware,
  reemplazarSoftwareStock,
  registrarReemplazarSoftware,
} from "@/services/equipos/equipo.service";
import {
  AssignEquipoDTO,
  CreateEquipoDTO,
  MontarComponenteStockDTO,
  RegistrarInstalarComponenteDTO,
  ReemplazarComponenteStockDTO,
  RegistrarReemplazarComponenteDTO,
  AsignarSoftwareStockDTO,
  RegistrarAsignarSoftwareDTO,
  ReemplazarSoftwareStockDTO,
  RegistrarReemplazarSoftwareDTO,
} from "@/types/equipo/equipo.requets.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useEquipoMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runMutation = async <T>(
    fn: () => Promise<T>,
    fallbackMessage: string,
  ): Promise<T> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await fn();
      onSuccess?.();
      return result;
    } catch (err: unknown) {
      const msg = getMutationErrorMessage(err, fallbackMessage);
      setError(msg);
      throw createMutationError(msg, err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCrearEquipo = (data: CreateEquipoDTO) =>
    runMutation(() => crearEquipo(data), "No se pudo registrar el equipo.");

  const handleAsignarEquipo = (id: number | string, data: AssignEquipoDTO) =>
    runMutation(() => asignarEquipo(id, data), "No se pudo asignar el equipo.");

  const handleLiberarEquipo = (id: number | string) =>
    runMutation(() => liberarEquipo(id), "No se pudo liberar el equipo.");

  const handleToggleEquipoEstado = (id: number | string) =>
    runMutation(
      () => toggleEquipoEstado(id),
      "No se pudo cambiar el estado del equipo.",
    );

  // --- HARDWARE ---
  const handleMontarComponenteStock = (
    idEquipo: number | string,
    data: MontarComponenteStockDTO,
  ) =>
    runMutation(
      () => montarComponenteStock(idEquipo, data),
      "No se pudo montar el componente desde stock.",
    );

  const handleRegistrarInstalarComponente = (
    idEquipo: number | string,
    data: RegistrarInstalarComponenteDTO,
  ) =>
    runMutation(
      () => registrarInstalarComponente(idEquipo, data),
      "No se pudo registrar e instalar el componente.",
    );

  const handleReemplazarComponenteStock = (
    idEquipo: number | string,
    idHardwareActual: number | string,
    data: ReemplazarComponenteStockDTO,
  ) =>
    runMutation(
      () => reemplazarComponenteStock(idEquipo, idHardwareActual, data),
      "No se pudo reemplazar el componente con stock.",
    );

  const handleRegistrarReemplazarComponente = (
    idEquipo: number | string,
    idHardwareActual: number | string,
    data: RegistrarReemplazarComponenteDTO,
  ) =>
    runMutation(
      () => registrarReemplazarComponente(idEquipo, idHardwareActual, data),
      "No se pudo registrar y reemplazar el componente.",
    );

  // --- SOFTWARE ---
  const handleAsignarSoftwareStock = (
    idEquipo: number | string,
    data: AsignarSoftwareStockDTO,
  ) =>
    runMutation(
      () => asignarSoftwareStock(idEquipo, data),
      "No se pudo asignar el software desde stock.",
    );

  const handleRegistrarAsignarSoftware = (
    idEquipo: number | string,
    data: RegistrarAsignarSoftwareDTO,
  ) =>
    runMutation(
      () => registrarAsignarSoftware(idEquipo, data),
      "No se pudo registrar y asignar el software.",
    );

  const handleReemplazarSoftwareStock = (
    idEquipo: number | string,
    idSoftwareEquipos: number | string,
    data: ReemplazarSoftwareStockDTO,
  ) =>
    runMutation(
      () => reemplazarSoftwareStock(idEquipo, idSoftwareEquipos, data),
      "No se pudo reemplazar la licencia con stock.",
    );

  const handleRegistrarReemplazarSoftware = (
    idEquipo: number | string,
    idSoftwareEquipos: number | string,
    data: RegistrarReemplazarSoftwareDTO,
  ) =>
    runMutation(
      () => registrarReemplazarSoftware(idEquipo, idSoftwareEquipos, data),
      "No se pudo registrar el software y reemplazar la licencia.",
    );

  return {
    crearEquipo: handleCrearEquipo,
    asignarEquipo: handleAsignarEquipo,
    liberarEquipo: handleLiberarEquipo,
    toggleEquipoEstado: handleToggleEquipoEstado,
    montarComponenteStock: handleMontarComponenteStock,
    registrarInstalarComponente: handleRegistrarInstalarComponente,
    reemplazarComponenteStock: handleReemplazarComponenteStock,
    registrarReemplazarComponente: handleRegistrarReemplazarComponente,
    asignarSoftwareStock: handleAsignarSoftwareStock,
    registrarAsignarSoftware: handleRegistrarAsignarSoftware,
    reemplazarSoftwareStock: handleReemplazarSoftwareStock,
    registrarReemplazarSoftware: handleRegistrarReemplazarSoftware,
    isSubmitting,
    error,
  };
};
