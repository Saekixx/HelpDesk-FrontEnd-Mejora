import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  CitaSoporteDetail,
  CompletarCitaRequest,
} from "@/types/cita/cita-soporte.type";

interface CitaCompletarModalProps {
  isOpen: boolean;
  cita: CitaSoporteDetail | null;
  onClose: () => void;
  onSubmit: (payload: CompletarCitaRequest) => Promise<void>;
  isSubmitting?: boolean;
}

const getTodayLocal = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toDatePart = (value?: string | null) => {
  if (!value) return "";
  const match = value.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
};

export const CitaCompletarModal = ({
  isOpen,
  cita,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CitaCompletarModalProps) => {
  const [observaciones, setObservaciones] = useState("");
  const [horaFin, setHoraFin] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const trimmed = observaciones.trim();
    if (!trimmed) {
      setValidationError(
        "Las observaciones del trabajo realizado son obligatorias.",
      );
      return;
    }

    const fecha = toDatePart(cita?.fecha_programada) || getTodayLocal();

    await onSubmit({
      observaciones: trimmed,
      hora_fin: horaFin ? `${fecha}T${horaFin}:00.000Z` : undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-[520px] p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xl">
        <DialogHeader className="space-y-1 text-left pr-8">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-extrabold text-slate-900">
              Completar cita
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500 font-medium">
            Registra el diagn&oacute;stico f&iacute;sico y el trabajo realizado
            durante la visita.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-slate-700">
                Observaciones del trabajo *
              </Label>
              <span className="text-[10px] font-semibold text-slate-400">
                {observaciones.length}/1000
              </span>
            </div>
            <textarea
              className="w-full h-32 p-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5722]/20 resize-none"
              placeholder="Ej. Se reemplaz&oacute; la fuente de poder y se verific&oacute; el encendido estable."
              value={observaciones}
              maxLength={1000}
              onChange={(event) => setObservaciones(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">
              Hora real de finalizaci&oacute;n
            </Label>
            <Input
              type="time"
              value={horaFin}
              onChange={(event) => setHoraFin(event.target.value)}
              className="rounded-xl text-xs h-11 sm:h-10"
            />
            <p className="text-[10px] text-slate-400 font-medium">
              Opcional. Si no se indica, el backend usar&aacute; la hora actual.
            </p>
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
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs px-4 cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
              )}
              Completar cita
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
