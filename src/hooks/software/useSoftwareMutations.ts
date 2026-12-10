import { useState, useCallback } from "react";
import {
  createSoftware,
  updateSoftware,
  assignSoftware,
  releaseSoftwareAssignment,
  toggleSoftwareStatus,
} from "@/services/software/software.service";
import {
  CreateSoftwareDTO,
  UpdateSoftwareDTO,
  AssignSoftwareDTO,
} from "@/types/software/software.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useSoftwareMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleCrear = useCallback(
    async (data: CreateSoftwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await createSoftware(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al registrar el software.",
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
    async (id: number | string, data: UpdateSoftwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await updateSoftware(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar el software.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const handleAsignar = useCallback(
    async (id: number | string, data: AssignSoftwareDTO) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await assignSoftware(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al asignar el equipo al software.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const handleLiberar = useCallback(
    async (idAssignment: number | string) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const mensaje = await releaseSoftwareAssignment(idAssignment);
        onSuccess?.();
        return mensaje;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al liberar la asignación del equipo.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const handleToggleStatus = useCallback(
    async (id: number | string) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const mensaje = await toggleSoftwareStatus(id);
        onSuccess?.();
        return mensaje;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al alternar el estado del software.",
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
    crearSoftware: handleCrear,
    actualizarSoftware: handleActualizar,
    asignarSoftware: handleAsignar,
    liberarSoftware: handleLiberar,
    toggleSoftwareStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
