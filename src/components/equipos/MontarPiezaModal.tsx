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
import { Cpu, PackageCheck, PlusCircle, Loader2 } from "lucide-react";
import { HardwareStockSelect } from "@/components/equipos/HardwareStockSelect";
import {
  registrarInstalarComponenteSchema,
  RegistrarInstalarComponenteFormValues,
  TIPOS_COMPONENTE_OPTIONS,
} from "@/schema/equipo/hoja-vida.schema";
import {
  MontarComponenteStockDTO,
  RegistrarInstalarComponenteDTO,
} from "@/types/equipo/equipo.requets.type";

interface MontarPiezaModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  equipoNombre?: string;
  isSubmitting?: boolean;
  onMontarStock: (
    equipoId: number | string,
    data: MontarComponenteStockDTO,
  ) => Promise<void> | void;
  onRegistrarInstalar: (
    equipoId: number | string,
    data: RegistrarInstalarComponenteDTO,
  ) => Promise<void> | void;
}

export function MontarPiezaModal({
  isOpen,
  onClose,
  equipoId,
  equipoNombre,
  isSubmitting = false,
  onMontarStock,
  onRegistrarInstalar,
}: MontarPiezaModalProps) {
  const [modo, setModo] = useState<"stock" | "nuevo">("stock");

  // Estado modo Stock
  const [tipoStock, setTipoStock] = useState<string>("");
  const [hardwareId, setHardwareId] = useState<string>("");
  const [fechaStock, setFechaStock] = useState<string>("");
  const [obsStock, setObsStock] = useState<string>("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrarInstalarComponenteFormValues>({
    resolver: zodResolver(registrarInstalarComponenteSchema),
    defaultValues: {
      tipo_componente: "MEMORIA_RAM",
      marca_modelo: "",
      numero_serie: "",
      proveedor: "",
      fecha_compra: "",
      url_factura: "",
      fecha_instalacion: "",
      observaciones: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      setModo("stock");
      setTipoStock("");
      setHardwareId("");
      setFechaStock("");
      setObsStock("");
      reset();
    }
  }, [isOpen, reset]);

  const handleSubmitStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipoId || !hardwareId) return;
    await onMontarStock(equipoId, {
      id_hardware: Number(hardwareId),
      ...(fechaStock ? { fecha_instalacion: fechaStock } : {}),
      ...(obsStock.trim() ? { observaciones: obsStock.trim() } : {}),
    });
  };

  const handleSubmitNuevo = async (
    values: RegistrarInstalarComponenteFormValues,
  ) => {
    if (!equipoId) return;
    await onRegistrarInstalar(equipoId, {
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
      ...(values.fecha_instalacion
        ? { fecha_instalacion: values.fecha_instalacion }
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
            <div className="h-10 w-10 rounded-xl bg-orange-50 border border-orange-200/70 flex items-center justify-center shrink-0">
              <Cpu className="h-5 w-5 text-[#b33900]" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Montar / Agregar Pieza de Hardware
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {equipoNombre
                  ? `Equipo: ${equipoNombre} · Instala una pieza disponible en stock o registra una nueva.`
                  : "Instala una pieza disponible en stock o registra una nueva."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-4">
          {/* Selector de origen */}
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
              Desde Stock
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
                    setHardwareId("");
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
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Componente Disponible en Stock{" "}
                  <span className="text-rose-500">*</span>
                </Label>
                <HardwareStockSelect
                  key={tipoStock}
                  tipoComponente={tipoStock}
                  value={hardwareId}
                  onValueChange={setHardwareId}
                  disabled={isSubmitting || !tipoStock}
                  placeholder="Seleccionar componente disponible"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="fecha-montar-stock"
                  className="text-xs font-bold text-slate-700"
                >
                  Fecha de Instalación{" "}
                  <span className="text-slate-400 font-normal">(Opcional)</span>
                </Label>
                <Input
                  id="fecha-montar-stock"
                  type="date"
                  value={fechaStock}
                  disabled={isSubmitting}
                  onChange={(e) => setFechaStock(e.target.value)}
                  className="h-10 text-xs rounded-xl border-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="obs-montar-stock"
                  className="text-xs font-bold text-slate-700"
                >
                  Observaciones{" "}
                  <span className="text-slate-400 font-normal">(Opcional)</span>
                </Label>
                <Textarea
                  id="obs-montar-stock"
                  rows={3}
                  placeholder="Ej. Ampliación de memoria solicitada por el usuario..."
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
                  disabled={!hardwareId || isSubmitting}
                  className="h-10 text-xs font-bold text-white bg-[#b33900] hover:bg-[#962f00] rounded-xl cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Montando...
                    </>
                  ) : (
                    "Montar Pieza"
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
                    Número de Serie <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. SN-RAM-2026-00456"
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
                    Marca y Modelo <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. Kingston Fury 16GB DDR4"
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
                    Fecha de Instalación
                  </Label>
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    {...register("fecha_instalacion")}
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
                  Observaciones
                </Label>
                <Textarea
                  rows={2}
                  placeholder="Motivo o detalle de instalación..."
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
                  className="h-10 text-xs font-bold text-white bg-[#b33900] hover:bg-[#962f00] rounded-xl cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    "Registrar e Instalar"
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
