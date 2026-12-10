import { useState, useCallback } from "react";
import {
  crearUsuario,
  actualizarUsuario,
  toggleUsuarioStatus,
} from "@/services/usuarios/usuario.service";
import { UsuarioRequest } from "@/types/usuario/usuario.request.type";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useUsuarioMutations = (onSuccess?: () => void) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleCrear = useCallback(
    async (data: UsuarioRequest) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await crearUsuario(data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al crear el usuario.",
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
    async (
      id: number,
      data: Partial<UsuarioRequest> & { resetPassword?: boolean },
    ) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await actualizarUsuario(id, data);
        onSuccess?.();
        return response.data;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al actualizar el usuario.",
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
    async (id: number) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const message = await toggleUsuarioStatus(id);
        onSuccess?.();
        return message;
      } catch (err: unknown) {
        const msg = getMutationErrorMessage(
          err,
          "Error al cambiar el estado del usuario.",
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
    crearUsuario: handleCrear,
    actualizarUsuario: handleActualizar,
    toggleUsuarioStatus: handleToggleStatus,
    isSubmitting,
    error,
  };
};
