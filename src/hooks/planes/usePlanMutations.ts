import { useState, useCallback } from "react";
import {
  crearPlan,
  actualizarPlan,
  togglePlanStatus,
} from "@/services/planes/plan.service";
import { PlanRequest } from "@/types/planes/plan.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const usePlanMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CREAR
  const handleCrear = useCallback(
    async (data: PlanRequest) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await crearPlan(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(err, "Error al crear el plan.");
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
    async (id: number, data: Partial<PlanRequest>) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await actualizarPlan(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar el plan.",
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
        const message = await togglePlanStatus(id);
        onSuccess?.();
        return message;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado del plan.",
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
    crearPlan: handleCrear,
    actualizarPlan: handleActualizar,
    togglePlanStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
