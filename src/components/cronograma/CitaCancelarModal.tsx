import { useState } from "react";
import type { FormEvent } from "react";
import { XCircle, Loader2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { CancelarCitaRequest } from "@/types/cita/cita-soporte.type";

interface CitaCancelarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CancelarCitaRequest) => Promise<void>;
  isSubmitting?: boolean;
}

export const CitaCancelarModal = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CitaCancelarModalProps) => {
  const [motivo, setMotivo] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const trimmed = motivo.trim();
    if (!trimmed) {
      setValidationError("El motivo de la cancelación es obligatorio.");
      return;
    }

    await onSubmit({ motivo: trimmed });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-[480px] p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xl">
        <DialogHeader className="space-y-1 text-left pr-8">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center">
              <XCircle className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-extrabold text-slate-900">
              Cancelar cita
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500 font-medium">
            Indica el motivo por el cual se cancela la visita t&eacute;cnica.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-slate-700">
                Motivo de la cancelaci&oacute;n *
              </Label>
              <span className="text-[10px] font-semibold text-slate-400">
                {motivo.length}/500
              </span>
            </div>
            <textarea
              className="w-full h-28 p-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5722]/20 resize-none"
              placeholder="Ej. El cliente solicit&oacute; suspender la visita por cierre temporal de sede."
              value={motivo}
              maxLength={500}
              onChange={(event) => setMotivo(event.target.value)}
              required
            />
          </div>

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-100 p-3 text-[11px] font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 rounded-xl text-xs cursor-pointer"
            >
              Volver
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs px-4 cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
              )}
              Confirmar cancelaci&oacute;n
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
