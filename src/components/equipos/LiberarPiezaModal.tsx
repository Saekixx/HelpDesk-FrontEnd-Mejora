import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LogOut, Loader2 } from "lucide-react";
import {
  ESTADOS_LIBERACION_COMPONENTE_OPTIONS,
  liberarComponenteHardwareSchema,
  type LiberarComponenteHardwareFormValues,
} from "@/schema/equipo/hoja-vida.schema";
import type { ComponenteActualInfo } from "./ReemplazarPiezaModal";
import type { TransitionHardwareDTO } from "@/types/hardware/hardware.request";

interface LiberarPiezaModalProps {
  isOpen: boolean;
  onClose: () => void;
  componente: ComponenteActualInfo | null;
  isSubmitting?: boolean;
  onConfirm: (
    idHardware: number | string,
    data: TransitionHardwareDTO,
  ) => Promise<void> | void;
}

export function LiberarPiezaModal({
  isOpen,
  onClose,
  componente,
  isSubmitting = false,
  onConfirm,
}: LiberarPiezaModalProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LiberarComponenteHardwareFormValues>({
    resolver: zodResolver(liberarComponenteHardwareSchema),
    defaultValues: {
      estado: "DISPONIBLE",
      motivo: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        estado: "DISPONIBLE",
        motivo: "",
      });
    }
  }, [isOpen, componente, reset]);

  const handleSubmitForm = async (
    values: LiberarComponenteHardwareFormValues,
  ) => {
    if (!componente) return;
    await onConfirm(componente.id_hardware, {
      estado: values.estado,
      motivo: values.motivo.trim(),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[520px] max-h-[90vh] overflow-y-auto p-0 gap-0 bg-white border border-slate-200 rounded-2xl shadow-xl">
        <DialogHeader className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-50 border border-rose-200/70 flex items-center justify-center shrink-0">
              <LogOut className="h-5 w-5 text-rose-600" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Liberar Componente de Hardware
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {componente
                  ? `Se retirará del equipo: ${componente.marca_modelo || `ID #${componente.id_hardware}`}${componente.numero_serie ? ` · SN: ${componente.numero_serie}` : ""}`
                  : "Retira el componente instalado y define su estado destino."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleSubmitForm)}
          className="px-6 py-5 space-y-4"
        >
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">
              Estado de Destino <span className="text-rose-500">*</span>
            </Label>
            <Controller
              name="estado"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  disabled={isSubmitting}
                  onValueChange={(val) => field.onChange(val ?? "")}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                    <SelectValue placeholder="Seleccionar estado de destino">
                      {ESTADOS_LIBERACION_COMPONENTE_OPTIONS.find(
                        (opt) => opt.value === field.value,
                      )?.label || undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ESTADOS_LIBERACION_COMPONENTE_OPTIONS.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={opt.value}
                        className="text-xs cursor-pointer"
                      >
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.estado && (
              <p className="text-[11px] text-rose-600">
                {errors.estado.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">
              Motivo / Observaciones del Retiro{" "}
              <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              rows={3}
              maxLength={500}
              placeholder="Ej. Se libera para reutilizar en otro equipo / presenta fallas..."
              disabled={isSubmitting}
              {...register("motivo")}
              className="text-xs rounded-xl border-slate-200 resize-none"
            />
            {errors.motivo && (
              <p className="text-[11px] text-rose-600">
                {errors.motivo.message}
              </p>
            )}
            <p className="text-[11px] text-slate-400">
              La fecha de retiro y el técnico responsable se registran
              automáticamente en el historial del componente.
            </p>
          </div>

          <DialogFooter className="pt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-10 text-xs font-bold rounded-xl cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !componente}
              className="h-10 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Liberando...
                </>
              ) : (
                "Confirmar Liberación"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
