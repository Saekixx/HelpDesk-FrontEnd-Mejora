import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  cancelarCita,
  completarCita,
  ponerCitaEnCamino,
  reprogramarCita,
} from "@/services/citas/cita-soporte.service";
import {
  CancelarCitaRequest,
  CitaTransicionResponse,
  CompletarCitaRequest,
  EnCaminoCitaRequest,
  ReprogramarCitaRequest,
} from "@/types/cita/cita-soporte.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useCitaMutations = (onSuccessCallback?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runMutation = useCallback(
    async (
      action: () => Promise<CitaTransicionResponse>,
      successFallback: string,
      errorFallback: string,
    ): Promise<CitaTransicionResponse> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await action();
        toast.success(response?.message || successFallback);
        onSuccessCallback?.();
        return response;
      } catch (err: unknown) {
        const message = getMutationErrorMessage(err, errorFallback);
        setError(message);
        toast.error(message);
        throw createMutationError(message, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccessCallback],
  );

  const marcarEnCamino = useCallback(
    (id: number | string, payload: EnCaminoCitaRequest = {}) =>
      runMutation(
        () => ponerCitaEnCamino(id, payload),
        "Cita marcada como en camino.",
        "No se pudo marcar la cita como en camino.",
      ),
    [runMutation],
  );

  const reprogramar = useCallback(
    (id: number | string, payload: ReprogramarCitaRequest) =>
      runMutation(
        () => reprogramarCita(id, payload),
        "Cita reprogramada correctamente.",
        "No se pudo reprogramar la cita.",
      ),
    [runMutation],
  );

  const completar = useCallback(
    (id: number | string, payload: CompletarCitaRequest) =>
      runMutation(
        () => completarCita(id, payload),
        "Cita completada correctamente.",
        "No se pudo completar la cita.",
      ),
    [runMutation],
  );

  const cancelar = useCallback(
    (id: number | string, payload: CancelarCitaRequest) =>
      runMutation(
        () => cancelarCita(id, payload),
        "Cita cancelada correctamente.",
        "No se pudo cancelar la cita.",
      ),
    [runMutation],
  );

  return {
    marcarEnCamino,
    reprogramar,
    completar,
    cancelar,
    isSubmitting,
    error,
  };
};
