import { useState, useCallback } from "react";
import {
  crearCliente,
  actualizarCliente,
  toggleClienteStatus,
} from "@/services/clientes/cliente.service";
import {
  CrearClientePayload,
  ActualizarClientePayload,
} from "@/types/cliente/cliente.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useClienteMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // CREAR CLIENTE (ATÓMICO)
  const handleCrear = useCallback(
    async (data: CrearClientePayload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await crearCliente(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al crear la empresa cliente.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  // ACTUALIZAR CLIENTE
  const handleActualizar = useCallback(
    async (id: number, data: ActualizarClientePayload) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await actualizarCliente(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar los datos del cliente.",
        );
        setError(msg);
        throw createMutationError(msg, err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  // TOGGLE STATUS
  const handleToggleStatus = useCallback(
    async (id: number) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const message = await toggleClienteStatus(id);
        onSuccess?.();
        return message;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado del cliente.",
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
    crearCliente: handleCrear,
    actualizarCliente: handleActualizar,
    toggleClienteStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
