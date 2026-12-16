import { useState, useEffect } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefreshCw, PackageCheck, PlusCircle, Loader2 } from "lucide-react";
import { HardwareStockSelect } from "@/components/equipos/HardwareStockSelect";
import {
  registrarReemplazarComponenteSchema,
  RegistrarReemplazarComponenteFormValues,
  TIPOS_COMPONENTE_OPTIONS,
} from "@/schema/equipo/hoja-vida.schema";
import {
  ReemplazarComponenteStockDTO,
  RegistrarReemplazarComponenteDTO,
} from "@/types/equipo/equipo.requets.type";

export interface ComponenteActualInfo {
  id_hardware: number | string;
  marca_modelo?: string;
  tipo_componente?: string;
  numero_serie?: string;
}

interface ReemplazarPiezaModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  componenteActual: ComponenteActualInfo | null;
  isSubmitting?: boolean;
  onReemplazarStock: (
    equipoId: number | string,
    idHardwareActual: number | string,
    data: ReemplazarComponenteStockDTO,
  ) => Promise<void> | void;
  onRegistrarReemplazar: (
    equipoId: number | string,
    idHardwareActual: number | string,
    data: RegistrarReemplazarComponenteDTO,
  ) => Promise<void> | void;
}

const getTipoComponenteActual = (componente: ComponenteActualInfo | null) => {
  const tipo = componente?.tipo_componente ?? "";
  return TIPOS_COMPONENTE_OPTIONS.some((opt) => opt.value === tipo)
    ? tipo
    : "";
};

export function ReemplazarPiezaModal({
  isOpen,
  onClose,
  equipoId,
  componenteActual,
  isSubmitting = false,
  onReemplazarStock,
  onRegistrarReemplazar,
}: ReemplazarPiezaModalProps) {
  const [modo, setModo] = useState<"stock" | "nuevo">("stock");

  const [tipoStock, setTipoStock] = useState<string>("");
  const [hardwareNuevoId, setHardwareNuevoId] = useState<string>("");
  const [fechaReemplazoStock, setFechaReemplazoStock] = useState<string>("");
  const [obsStock, setObsStock] = useState<string>("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrarReemplazarComponenteFormValues>({
    resolver: zodResolver(registrarReemplazarComponenteSchema),
    defaultValues: {
      tipo_componente:
        componenteActual?.tipo_componente || "ALMACENAMIENTO_SSD",
      marca_modelo: "",
      numero_serie: "",
      proveedor: "",
      fecha_compra: "",
      url_factura: "",
      fecha_reemplazo: "",
      observaciones: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      setModo("stock");
      setTipoStock(getTipoComponenteActual(componenteActual));
      setHardwareNuevoId("");
      setFechaReemplazoStock("");
      setObsStock("");
      reset({
        tipo_componente:
          componenteActual?.tipo_componente || "ALMACENAMIENTO_SSD",
        marca_modelo: "",
        numero_serie: "",
        proveedor: "",
        fecha_compra: "",
        url_factura: "",
        fecha_reemplazo: "",
        observaciones: "",
      });
    }
  }, [isOpen, componenteActual, reset]);

  const handleSubmitStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipoId || !componenteActual || !hardwareNuevoId) return;
    await onReemplazarStock(equipoId, componenteActual.id_hardware, {
      id_hardware_nuevo: Number(hardwareNuevoId),
      ...(fechaReemplazoStock ? { fecha_reemplazo: fechaReemplazoStock } : {}),
      ...(obsStock.trim() ? { observaciones: obsStock.trim() } : {}),
    });
  };

  const handleSubmitNuevo = async (
    values: RegistrarReemplazarComponenteFormValues,
  ) => {
    if (!equipoId || !componenteActual) return;
    await onRegistrarReemplazar(equipoId, componenteActual.id_hardware, {
      tipo_componente: values.tipo_componente,
      marca_modelo: values.marca_modelo.trim(),
      numero_serie: values.numero_serie.trim(),
      ...(values.proveedor?.trim()
        ? { proveedor: values.proveedor.trim() }
        : {}),
      ...(values.fecha_compra ? { fecha_compra: values.fecha_compra } : {}),
      ...(values.url_factura?.trim()
        ? { url_factura: values.url_factura.trim() }
        : {}),
      ...(values.fecha_reemplazo
        ? { fecha_reemplazo: values.fecha_reemplazo }
        : {}),
      ...(values.observaciones?.trim()
        ? { observaciones: values.observaciones.trim() }
        : {}),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[580px] max-h-[90vh] overflow-y-auto p-0 gap-0 bg-white border border-slate-200 rounded-2xl shadow-xl">
        <DialogHeader className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
              <RefreshCw className="h-5 w-5 text-amber-600" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Reemplazar Componente de Hardware
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {componenteActual
                  ? `Retirará: ${componenteActual.marca_modelo || `ID #${componenteActual.id_hardware}`}${componenteActual.numero_serie ? ` · SN: ${componenteActual.numero_serie}` : ""}`
                  : "Retira el componente actual y monta el reemplazo."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setModo("stock")}
              className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                modo === "stock"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
              Pieza en Stock
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setModo("nuevo")}
              className={`h-9 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                modo === "nuevo"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5 text-[#b33900]" />
              Registrar Nueva
            </button>
          </div>

          {modo === "stock" ? (
            <form onSubmit={handleSubmitStock} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Tipo de Componente <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={tipoStock}
                  disabled={isSubmitting}
                  onValueChange={(val) => {
                    setTipoStock(val ?? "");
                    setHardwareNuevoId("");
                  }}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                    <SelectValue placeholder="Seleccionar tipo de componente">
                      {TIPOS_COMPONENTE_OPTIONS.find(
                        (opt) => opt.value === tipoStock,
                      )?.label || undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {TIPOS_COMPONENTE_OPTIONS.map((opt) => (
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
                {!tipoStock && (
                  <p className="text-[11px] text-slate-400">
                    Selecciona el tipo de componente para listar las piezas
                    disponibles.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Pieza de Reemplazo Disponible{" "}
                  <span className="text-rose-500">*</span>
                </Label>
                <HardwareStockSelect
                  key={tipoStock}
                  tipoComponente={tipoStock}
                  value={hardwareNuevoId}
                  onValueChange={setHardwareNuevoId}
                  disabled={isSubmitting || !tipoStock}
                  placeholder="Seleccionar pieza de stock"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Fecha de Reemplazo
                </Label>
                <Input
                  type="date"
                  value={fechaReemplazoStock}
                  disabled={isSubmitting}
                  onChange={(e) => setFechaReemplazoStock(e.target.value)}
                  className="h-10 text-xs rounded-xl border-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Motivo / Observaciones del Retiro
                </Label>
                <Textarea
                  rows={3}
                  placeholder="Ej. El disco anterior presentaba sectores dañados..."
                  value={obsStock}
                  disabled={isSubmitting}
                  onChange={(e) => setObsStock(e.target.value)}
                  className="text-xs rounded-xl border-slate-200 resize-none"
                />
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
                  disabled={!hardwareNuevoId || isSubmitting}
                  className="h-10 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Reemplazando...
                    </>
                  ) : (
                    "Confirmar Reemplazo"
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : (
            <form
              onSubmit={handleSubmit(handleSubmitNuevo)}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Tipo de Componente <span className="text-rose-500">*</span>
                  </Label>
                  <Controller
                    name="tipo_componente"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        disabled={isSubmitting}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                          <SelectValue placeholder="Seleccionar tipo">
                            {TIPOS_COMPONENTE_OPTIONS.find(
                              (opt) => opt.value === field.value,
                            )?.label || undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {TIPOS_COMPONENTE_OPTIONS.map((opt) => (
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
                  {errors.tipo_componente && (
                    <p className="text-[11px] text-rose-600">
                      {errors.tipo_componente.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Número de Serie Nuevo{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. SN-SSD-2026-00789"
                    disabled={isSubmitting}
                    {...register("numero_serie")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                  {errors.numero_serie && (
                    <p className="text-[11px] text-rose-600">
                      {errors.numero_serie.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Marca y Modelo Nuevo{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. Samsung 970 EVO 1TB"
                    disabled={isSubmitting}
                    {...register("marca_modelo")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                  {errors.marca_modelo && (
                    <p className="text-[11px] text-rose-600">
                      {errors.marca_modelo.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Proveedor
                  </Label>
                  <Input
                    placeholder="ej. Tecnoglobal S.A.C."
                    disabled={isSubmitting}
                    {...register("proveedor")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Fecha de Compra
                  </Label>
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    {...register("fecha_compra")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Fecha de Reemplazo
                  </Label>
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    {...register("fecha_reemplazo")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  URL / Referencia de Factura
                </Label>
                <Input
                  placeholder="ej. facturas/fac-001.pdf"
                  disabled={isSubmitting}
                  {...register("url_factura")}
                  className="h-10 text-xs rounded-xl border-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Motivo / Observaciones del Reemplazo
                </Label>
                <Textarea
                  rows={2}
                  placeholder="Motivo del cambio..."
                  disabled={isSubmitting}
                  {...register("observaciones")}
                  className="text-xs rounded-xl border-slate-200 resize-none"
                />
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
                  disabled={isSubmitting}
                  className="h-10 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Reemplazando...
                    </>
                  ) : (
                    "Registrar y Reemplazar"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
