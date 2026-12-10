import { useState, useCallback } from "react";
import {
  createHardware,
  transitionHardware,
  updateHardware,
} from "@/services/hardware/hardware.service";
import {
  CreateHardwareDTO,
  TransitionHardwareDTO,
  UpdateHardwareDTO,
} from "@/types/hardware/hardware.request";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useHardwareMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleCrear = useCallback(
    async (data: CreateHardwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await createHardware(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al registrar el hardware.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const handleActualizar = useCallback(
    async (id: number | string, data: UpdateHardwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await updateHardware(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar el hardware.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const handleTransicion = useCallback(
    async (id: number | string, data: TransitionHardwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await transitionHardware(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado del hardware.",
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
    crearHardware: handleCrear,
    actualizarHardware: handleActualizar,
    transicionHardware: handleTransicion,
    isSubmitting,
    error,
  };
};
