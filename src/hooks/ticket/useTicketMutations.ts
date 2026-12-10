import { useState } from "react";
import { toast } from "sonner";
import { createTicketRequest } from "@/types/ticket/ticket.request";
import {
  createTicket,
  closeTicket,
  reopenTicket,
  assignSupportToTicket,
} from "@/services/ticket/ticket.service";
import {
  createMutationError,
  getMutationErrorMessage,
} from "@/lib/mutation-error";

export const useTicketMutations = (onSuccessCallback?: () => void) => {
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [isReopening, setIsReopening] = useState<boolean>(false);
  const [isAssigning, setIsAssigning] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Crear ticket
  const createTicketHandler = async (data: createTicketRequest) => {
    setIsCreating(true);
    setError(null);
    try {
      const response = await createTicket(data);
      toast.success("Ticket creado exitosamente");
      onSuccessCallback?.();
      return response;
    } catch (err: unknown) {
      console.error("Error al crear ticket:", err);
      const errorMessage = getMutationErrorMessage(
        err,
        "Ocurrió un error al crear el ticket",
      );
      setError(errorMessage);
      toast.error(errorMessage);
      throw createMutationError(errorMessage, err);
    } finally {
      setIsCreating(false);
    }
  };

  // Cerrar ticket
  const closeTicketHandler = async (
    ticketId: number,
    reporteCierre: string,
  ) => {
    setIsClosing(true);
    setError(null);
    try {
      const response = await closeTicket(ticketId, reporteCierre);
      toast.success("Ticket cerrado exitosamente");
      onSuccessCallback?.();
      return response;
    } catch (err: unknown) {
      console.error("Error al cerrar ticket:", err);
      const errorMessage = getMutationErrorMessage(
        err,
        "Ocurrió un error al cerrar el ticket",
      );
      setError(errorMessage);
      toast.error(errorMessage);
      throw createMutationError(errorMessage, err);
    } finally {
      setIsClosing(false);
    }
  };

  // Reabrir ticket
  const reopenTicketHandler = async (
    ticketId: number,
    motivoReapertura: string,
  ) => {
    setIsReopening(true);
    setError(null);
    try {
      const response = await reopenTicket(ticketId, motivoReapertura);
      toast.success("Ticket reabierto exitosamente");
      onSuccessCallback?.();
      return response;
    } catch (err: unknown) {
      console.error("Error al reabrir ticket:", err);
      const errorMessage = getMutationErrorMessage(
        err,
        "Ocurrió un error al reabrir el ticket",
      );
      setError(errorMessage);
      toast.error(errorMessage);
      throw createMutationError(errorMessage, err);
    } finally {
      setIsReopening(false);
    }
  };

  // Asignar soporte
  const assignSupportHandler = async (ticketId: number, idSoporte: number) => {
    setIsAssigning(true);
    setError(null);
    try {
      const response = await assignSupportToTicket(ticketId, idSoporte);
      toast.success("Soporte asignado exitosamente");
      onSuccessCallback?.();
      return response;
    } catch (err: unknown) {
      console.error("Error al asignar soporte:", err);
      const errorMessage = getMutationErrorMessage(
        err,
        "Ocurrió un error al asignar soporte",
      );
      setError(errorMessage);
      toast.error(errorMessage);
      throw createMutationError(errorMessage, err);
    } finally {
      setIsAssigning(false);
    }
  };

  return {
    createTicket: createTicketHandler,
    closeTicket: closeTicketHandler,
    reopenTicket: reopenTicketHandler,
    assignSupport: assignSupportHandler,
    isCreating,
    isClosing,
    isReopening,
    isAssigning,
    isSubmitting: isCreating || isClosing || isReopening || isAssigning,
    error,
  };
};
