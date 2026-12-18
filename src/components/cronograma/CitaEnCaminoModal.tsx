import { useState } from "react";
import type { FormEvent } from "react";
import { Navigation, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { EnCaminoCitaRequest } from "@/types/cita/cita-soporte.type";

interface CitaEnCaminoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: EnCaminoCitaRequest) => Promise<void>;
  isSubmitting?: boolean;
}

export const CitaEnCaminoModal = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CitaEnCaminoModalProps) => {
  const [observaciones, setObservaciones] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = observaciones.trim();
    await onSubmit({ observaciones: trimmed || undefined });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-[480px] p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xl">
        <DialogHeader className="space-y-1 text-left pr-8">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
              <Navigation className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-extrabold text-slate-900">
              Marcar cita en camino
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500 font-medium">
            Indica que el t&eacute;cnico ya se dirige a la sede. La observaci&oacute;n
            es opcional.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-slate-700">
                Observaciones
              </Label>
              <span className="text-[10px] font-semibold text-slate-400">
                {observaciones.length}/500
              </span>
            </div>
            <textarea
              className="w-full h-24 p-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5722]/20 resize-none"
              placeholder="Ej. Saliendo de base hacia la sede, tr&aacute;nsito moderado."
              value={observaciones}
              maxLength={500}
              onChange={(event) => setObservaciones(event.target.value)}
            />
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 rounded-xl text-xs cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs px-4 cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
              )}
              Marcar en camino
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
