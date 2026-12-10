import { useState, useCallback } from "react";
import {
  crearArea,
  actualizarArea,
  toggleAreaStatus,
} from "@/services/areas/area.service";
import { AreaRequest } from "@/types/area/area.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useAreaMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CREAR
  const handleCrear = useCallback(
    async (data: AreaRequest) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await crearArea(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(err, "Error al crear el área.");
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  // ACTUALIZAR
  const handleActualizar = useCallback(
    async (id: number, data: Partial<AreaRequest>) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await actualizarArea(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar el área.",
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
        const message = await toggleAreaStatus(id);
        onSuccess?.();
        return message;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado del área.",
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
    crearArea: handleCrear,
    actualizarArea: handleActualizar,
    toggleAreaStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
