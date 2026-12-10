import { useState, useCallback } from "react";
import {
  crearSucursal,
  actualizarSucursal,
  toggleSucursalStatus,
} from "@/services/sucursales/sucursal.service";
import { SucursalRequest } from "@/types/sucursal/sucursal.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useSucursalMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CREAR
  const handleCrear = useCallback(
    async (data: SucursalRequest) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await crearSucursal(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al crear la sucursal.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  // ACTUALIZAR / EDITAR
  const handleActualizar = useCallback(
    async (id: number, data: Partial<SucursalRequest>) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await actualizarSucursal(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar la sucursal.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  // CAMBIAR ESTADO (ACTIVAR / DESACTIVAR)
  const handleToggleStatus = useCallback(
    async (id: number) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const message = await toggleSucursalStatus(id);
        onSuccess?.();
        return message;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado de la sucursal.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  return {
    crearSucursal: handleCrear,
    actualizarSucursal: handleActualizar,
    toggleSucursalStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
