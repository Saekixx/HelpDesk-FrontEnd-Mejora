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
} from "@/services/equipos/equipo.service";
import {
  AssignEquipoDTO,
  CreateEquipoDTO,
  MontarComponenteStockDTO,
  RegistrarInstalarComponenteDTO,
  ReemplazarComponenteStockDTO,
  RegistrarReemplazarComponenteDTO,
} from "@/types/equipo/equipo.requets.type";

export const useEquipoMutations = () => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runMutation = async <T>(
    fn: () => Promise<T>,
    fallbackMessage: string,
  ): Promise<T> => {
    setIsSubmitting(true);
    setError(null);
    try {
      return await fn();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || fallbackMessage;
      setError(msg);
      throw err;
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

  return {
    crearEquipo: handleCrearEquipo,
    asignarEquipo: handleAsignarEquipo,
    liberarEquipo: handleLiberarEquipo,
    toggleEquipoEstado: handleToggleEquipoEstado,
    montarComponenteStock: handleMontarComponenteStock,
    registrarInstalarComponente: handleRegistrarInstalarComponente,
    reemplazarComponenteStock: handleReemplazarComponenteStock,
    registrarReemplazarComponente: handleRegistrarReemplazarComponente,
    isSubmitting,
    error,
  };
};
