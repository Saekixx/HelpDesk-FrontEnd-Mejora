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
import { RefreshCw, Layers, PlusCircle, Loader2 } from "lucide-react";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import {
  registrarReemplazarSoftwareSchema,
  RegistrarReemplazarSoftwareFormValues,
  TIPOS_LICENCIA_OPTIONS,
} from "@/schema/equipo/hoja-vida.schema";
import {
  ReemplazarSoftwareStockDTO,
  RegistrarReemplazarSoftwareDTO,
} from "@/types/equipo/equipo.requets.type";

export interface SoftwareAsignadoInfo {
  id_software_equipos: number | string;
  nombre_software?: string;
  licencia_especifica?: string | null;
}

interface ReemplazarSoftwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  sucursalId?: number | null;
  softwareActual: SoftwareAsignadoInfo | null;
  isSubmitting?: boolean;
  onReemplazarStock: (
    equipoId: number | string,
    idSoftwareEquipos: number | string,
    data: ReemplazarSoftwareStockDTO,
  ) => Promise<void> | void;
  onRegistrarReemplazar: (
    equipoId: number | string,
    idSoftwareEquipos: number | string,
    data: RegistrarReemplazarSoftwareDTO,
  ) => Promise<void> | void;
}

export function ReemplazarSoftwareModal({
  isOpen,
  onClose,
  equipoId,
  sucursalId,
  softwareActual,
  isSubmitting = false,
  onReemplazarStock,
  onRegistrarReemplazar,
}: ReemplazarSoftwareModalProps) {
  const [modo, setModo] = useState<"stock" | "nuevo">("stock");

  const [softwareId, setSoftwareId] = useState<string>("");
  const [licenciaStock, setLicenciaStock] = useState<string>("");
  const [fechaStock, setFechaStock] = useState<string>("");
  const [motivoStock, setMotivoStock] = useState<string>("");

  const { softwareOptions, getSoftwareOptions, loading } = useCatalogOptions();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrarReemplazarSoftwareFormValues>({
    resolver: zodResolver(registrarReemplazarSoftwareSchema),
    defaultValues: {
      nombre_software: "",
      categoria: "",
      tipo_licencia: "Monousuario_OEM",
      proveedor: "",
      licencia_especifica: "",
      correo_asociado: "",
      password_enc: "",
      fecha_instalacion: "",
      fecha_vencimiento: "",
      motivo_cambio: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      setModo("stock");
      setSoftwareId("");
      setLicenciaStock("");
      setFechaStock("");
      setMotivoStock("");
      reset({
        nombre_software: "",
        categoria: "",
        tipo_licencia: "Monousuario_OEM",
        proveedor: "",
        licencia_especifica: "",
        correo_asociado: "",
        password_enc: "",
        fecha_instalacion: "",
        fecha_vencimiento: "",
        motivo_cambio: "",
      });
      if (sucursalId) {
        getSoftwareOptions({
          id_sucursal: Number(sucursalId),
          solo_disponibles: true,
        });
      }
    }
  }, [isOpen, sucursalId, getSoftwareOptions, reset]);

  const handleSubmitStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipoId || !softwareActual || !softwareId || !licenciaStock.trim())
      return;
    await onReemplazarStock(equipoId, softwareActual.id_software_equipos, {
      id_software: Number(softwareId),
      licencia_especifica: licenciaStock.trim(),
      ...(fechaStock ? { fecha_instalacion: fechaStock } : {}),
      ...(motivoStock.trim() ? { motivo_cambio: motivoStock.trim() } : {}),
    });
  };

  const handleSubmitNuevo = async (
    values: RegistrarReemplazarSoftwareFormValues,
  ) => {
    if (!equipoId || !softwareActual) return;
    await onRegistrarReemplazar(equipoId, softwareActual.id_software_equipos, {
      nombre_software: values.nombre_software.trim(),
      licencia_especifica: values.licencia_especifica.trim(),
      ...(values.categoria?.trim()
        ? { categoria: values.categoria.trim() }
        : {}),
      ...(values.tipo_licencia ? { tipo_licencia: values.tipo_licencia } : {}),
      ...(values.proveedor?.trim()
        ? { proveedor: values.proveedor.trim() }
        : {}),
      ...(values.correo_asociado?.trim()
        ? { correo_asociado: values.correo_asociado.trim() }
        : {}),
      ...(values.password_enc ? { password_enc: values.password_enc } : {}),
      ...(values.fecha_instalacion
        ? { fecha_instalacion: values.fecha_instalacion }
        : {}),
      ...(values.fecha_vencimiento
        ? { fecha_vencimiento: values.fecha_vencimiento }
        : {}),
      ...(values.motivo_cambio?.trim()
        ? { motivo_cambio: values.motivo_cambio.trim() }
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
                Reemplazar Licencia de Software
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {softwareActual
                  ? `Reemplazará: ${softwareActual.nombre_software || `Asignación #${softwareActual.id_software_equipos}`}`
                  : "Retira la licencia actual y asigna el reemplazo."}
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
              <Layers className="h-3.5 w-3.5 text-blue-600" />
              Licencia en Stock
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
              Registrar Nuevo
            </button>
          </div>

          {modo === "stock" ? (
            <form onSubmit={handleSubmitStock} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Software Disponible <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={softwareId}
                  disabled={loading.softwareOptions || isSubmitting}
                  onValueChange={(value) => setSoftwareId(value ?? "")}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                    <SelectValue
                      placeholder={
                        loading.softwareOptions
                          ? "Cargando software..."
                          : "Seleccionar software de stock"
                      }
                    >
                      {softwareOptions.find(
                        (opt) => String(opt.value) === softwareId,
                      )?.label || undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {softwareOptions.map((opt) => (
                      <SelectItem
                        key={opt.value}
                        value={String(opt.value)}
                        className="text-xs cursor-pointer"
                      >
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Licencia Específica <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. XXXXX-YYYYY-ZZZZZ-AAAAA-BBBBB"
                    value={licenciaStock}
                    disabled={isSubmitting}
                    onChange={(e) => setLicenciaStock(e.target.value)}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Fecha de Instalación
                  </Label>
                  <Input
                    type="date"
                    value={fechaStock}
                    disabled={isSubmitting}
                    onChange={(e) => setFechaStock(e.target.value)}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Motivo del Cambio
                </Label>
                <Textarea
                  rows={3}
                  placeholder="Ej. La licencia anterior venció y no fue renovada..."
                  value={motivoStock}
                  disabled={isSubmitting}
                  onChange={(e) => setMotivoStock(e.target.value)}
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
                  disabled={
                    !softwareId || !licenciaStock.trim() || isSubmitting
                  }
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
                    Nombre del Software <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="ej. Microsoft Office 2021 Professional"
                    disabled={isSubmitting}
                    {...register("nombre_software")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                  {errors.nombre_software && (
                    <p className="text-[11px] text-rose-600">
                      {errors.nombre_software.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Categoría
                  </Label>
                  <Input
                    placeholder="ej. Ofimática"
                    disabled={isSubmitting}
                    {...register("categoria")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Tipo de Licencia
                  </Label>
                  <Controller
                    name="tipo_licencia"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value || "Monousuario_OEM"}
                        disabled={isSubmitting}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                          <SelectValue placeholder="Seleccionar tipo">
                            {TIPOS_LICENCIA_OPTIONS.find(
                              (opt) =>
                                opt.value ===
                                (field.value || "Monousuario_OEM"),
                            )?.label || undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {TIPOS_LICENCIA_OPTIONS.map((opt) => (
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

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Licencia Específica <span className="text-rose-500">*</span>
                </Label>
                <Input
                  placeholder="ej. XXXXX-YYYYY-ZZZZZ-AAAAA-BBBBB"
                  disabled={isSubmitting}
                  {...register("licencia_especifica")}
                  className="h-10 text-xs rounded-xl border-slate-200"
                />
                {errors.licencia_especifica && (
                  <p className="text-[11px] text-rose-600">
                    {errors.licencia_especifica.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Correo Asociado
                  </Label>
                  <Input
                    type="email"
                    placeholder="ej. soporte@acme.com"
                    disabled={isSubmitting}
                    {...register("correo_asociado")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                  {errors.correo_asociado && (
                    <p className="text-[11px] text-rose-600">
                      {errors.correo_asociado.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Contraseña / Credencial
                  </Label>
                  <Input
                    type="password"
                    placeholder="Opcional"
                    disabled={isSubmitting}
                    {...register("password_enc")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-700">
                    Fecha de Vencimiento
                  </Label>
                  <Input
                    type="date"
                    disabled={isSubmitting}
                    {...register("fecha_vencimiento")}
                    className="h-10 text-xs rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Motivo del Cambio
                </Label>
                <Textarea
                  rows={2}
                  placeholder="Ej. La licencia anterior venció y se adquirió una nueva..."
                  disabled={isSubmitting}
                  {...register("motivo_cambio")}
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
