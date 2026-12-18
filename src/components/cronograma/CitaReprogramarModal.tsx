import { useState } from "react";
import type { FormEvent } from "react";
import { CalendarClock, Loader2, AlertCircle } from "lucide-react";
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
  ReprogramarCitaRequest,
} from "@/types/cita/cita-soporte.type";

interface CitaReprogramarModalProps {
  isOpen: boolean;
  cita: CitaSoporteDetail | null;
  onClose: () => void;
  onSubmit: (payload: ReprogramarCitaRequest) => Promise<void>;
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

const toTimePart = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.toISOString().slice(11, 16);
  }
  const match = value.match(/(\d{2}:\d{2})/);
  return match ? match[1] : "";
};

const buildIsoDateTime = (date: string, time: string) =>
  `${date}T${time}:00.000Z`;

export const CitaReprogramarModal = ({
  isOpen,
  cita,
  onClose,
  onSubmit,
  isSubmitting = false,
}: CitaReprogramarModalProps) => {
  const [fecha, setFecha] = useState(
    () => toDatePart(cita?.fecha_programada) || getTodayLocal(),
  );
  const [horaInicio, setHoraInicio] = useState(
    () => toTimePart(cita?.hora_inicio) || "09:00",
  );
  const [horaFin, setHoraFin] = useState(() => toTimePart(cita?.hora_fin));
  const [motivo, setMotivo] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const trimmedMotivo = motivo.trim();

    if (!fecha || !horaInicio) {
      setValidationError(
        "La nueva fecha y la hora de inicio son obligatorias.",
      );
      return;
    }

    if (horaFin && horaFin <= horaInicio) {
      setValidationError(
        "La hora de fin debe ser posterior a la hora de inicio.",
      );
      return;
    }

    if (!trimmedMotivo) {
      setValidationError("El motivo de la reprogramación es obligatorio.");
      return;
    }

    await onSubmit({
      fecha_programada: fecha,
      hora_inicio: buildIsoDateTime(fecha, horaInicio),
      hora_fin: horaFin ? buildIsoDateTime(fecha, horaFin) : null,
      motivo: trimmedMotivo,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:max-w-[540px] p-4 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xl">
        <DialogHeader className="space-y-1 text-left pr-8">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center">
              <CalendarClock className="h-4 w-4" />
            </div>
            <DialogTitle className="text-base font-extrabold text-slate-900">
              Reprogramar cita
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500 font-medium">
            Define la nueva fecha y horario de la visita. El motivo es
            obligatorio.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">
                Fecha *
              </Label>
              <Input
                type="date"
                value={fecha}
                onChange={(event) => setFecha(event.target.value)}
                className="rounded-xl text-xs h-11 sm:h-10"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">
                Hora inicio *
              </Label>
              <Input
                type="time"
                value={horaInicio}
                onChange={(event) => setHoraInicio(event.target.value)}
                className="rounded-xl text-xs h-11 sm:h-10"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">
                Hora fin
              </Label>
              <Input
                type="time"
                value={horaFin}
                onChange={(event) => setHoraFin(event.target.value)}
                className="rounded-xl text-xs h-11 sm:h-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-slate-700">
                Motivo de la reprogramaci&oacute;n *
              </Label>
              <span className="text-[10px] font-semibold text-slate-400">
                {motivo.length}/500
              </span>
            </div>
            <textarea
              className="w-full h-24 p-3 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff5722]/20 resize-none"
              placeholder="Ej. Retraso por atenci&oacute;n previa extendida."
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
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-h-11 sm:h-8 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs px-4 cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
              )}
              Reprogramar cita
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
