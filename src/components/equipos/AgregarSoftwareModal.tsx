import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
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
import { KeyRound, Layers, PlusCircle, Loader2 } from "lucide-react";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import {
  registrarAsignarSoftwareSchema,
  RegistrarAsignarSoftwareFormValues,
} from "@/schema/equipo/hoja-vida.schema";
import {
  AsignarSoftwareStockDTO,
  RegistrarAsignarSoftwareDTO,
} from "@/types/equipo/equipo.requets.type";

interface AgregarSoftwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  sucursalId?: number | null;
  equipoNombre?: string;
  isSubmitting?: boolean;
  onAsignarStock: (
    equipoId: number | string,
    data: AsignarSoftwareStockDTO,
  ) => Promise<void> | void;
  onRegistrarAsignar: (
    equipoId: number | string,
    data: RegistrarAsignarSoftwareDTO,
  ) => Promise<void> | void;
}

export function AgregarSoftwareModal({
  isOpen,
  onClose,
  equipoId,
  sucursalId,
  equipoNombre,
  isSubmitting = false,
  onAsignarStock,
  onRegistrarAsignar,
}: AgregarSoftwareModalProps) {
  const [modo, setModo] = useState<"stock" | "nuevo">("stock");

  const [softwareId, setSoftwareId] = useState<string>("");
  const [licenciaStock, setLicenciaStock] = useState<string>("");
  const [obsStock, setObsStock] = useState<string>("");
  const lastSyncedSoftwareIdRef = useRef<string>("");

  const { softwareOptions, rawSoftwareOptions, getSoftwareOptions, loading } =
    useCatalogOptions();

  const findSelectedSoftwareOption = (id: string) =>
    rawSoftwareOptions.find(
      (opt) => String(opt.id ?? opt.id_software) === id,
    );

  const handleSoftwareChange = (val: string | null) => {
    const nextId = val ?? "";
    setSoftwareId(nextId);
    lastSyncedSoftwareIdRef.current = nextId;
    const selected = nextId ? findSelectedSoftwareOption(nextId) : undefined;
    setLicenciaStock(selected?.licencia_master_key ?? "");
  };

  // Si al abrir o cargar las opciones ya existe un software seleccionado
  // (por ejemplo, preselección por defecto), autocompleta su llave maestra.
  useEffect(() => {
    if (!softwareId) return;
    if (lastSyncedSoftwareIdRef.current === softwareId) return;
    const selected = findSelectedSoftwareOption(softwareId);
    if (!selected) return;
    lastSyncedSoftwareIdRef.current = softwareId;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLicenciaStock(selected.licencia_master_key ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [softwareId, rawSoftwareOptions]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrarAsignarSoftwareFormValues>({
    resolver: zodResolver(registrarAsignarSoftwareSchema),
    defaultValues: {
      nombre_software: "",
      proveedor: "",
      licencia_especifica: "",
      correo_asociado: "",
      password_enc: "",
      url_factura: "",
      fecha_instalacion: "",
      fecha_vencimiento: "",
      observaciones: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      setModo("stock");
      setSoftwareId("");
      lastSyncedSoftwareIdRef.current = "";
      setLicenciaStock("");
      setObsStock("");
      reset();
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
    if (!equipoId || !softwareId || !licenciaStock.trim()) return;
    await onAsignarStock(equipoId, {
      id_software: Number(softwareId),
      licencia_especifica: licenciaStock.trim(),
      ...(obsStock.trim() ? { observaciones: obsStock.trim() } : {}),
    });
  };

  const handleSubmitNuevo = async (
    values: RegistrarAsignarSoftwareFormValues,
  ) => {
    if (!equipoId) return;
    await onRegistrarAsignar(equipoId, {
      nombre_software: values.nombre_software.trim(),
      licencia_especifica: values.licencia_especifica.trim(),
      ...(values.proveedor?.trim()
        ? { proveedor: values.proveedor.trim() }
        : {}),
      ...(values.correo_asociado?.trim()
        ? { correo_asociado: values.correo_asociado.trim() }
        : {}),
      ...(values.password_enc ? { password_enc: values.password_enc } : {}),
      ...(values.url_factura?.trim()
        ? { url_factura: values.url_factura.trim() }
        : {}),
      ...(values.fecha_instalacion
        ? { fecha_instalacion: values.fecha_instalacion }
        : {}),
      ...(values.fecha_vencimiento
        ? { fecha_vencimiento: values.fecha_vencimiento }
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
              <KeyRound className="h-5 w-5 text-[#b33900]" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Agregar Software / Licencia
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                {equipoNombre
                  ? `Equipo: ${equipoNombre} · Asigna un cupo de stock o registra un software nuevo.`
                  : "Asigna un cupo de stock o registra un software nuevo."}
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
              Software en Stock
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
                  Software Disponible en Sucursal{" "}
                  <span className="text-rose-500">*</span>
                </Label>
                <Select
                  value={softwareId}
                  disabled={loading.softwareOptions || isSubmitting}
                  onValueChange={handleSoftwareChange}
                >
                  <SelectTrigger className="h-10 text-xs rounded-xl border-slate-200 cursor-pointer">
                    <SelectValue
                      placeholder={
                        loading.softwareOptions
                          ? "Cargando software disponible..."
                          : "Seleccionar software"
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

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-700">
                  Licencia / Clave Específica{" "}
                  <span className="text-rose-500">*</span>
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
                  Observaciones
                </Label>
                <Textarea
                  rows={3}
                  placeholder="Ej. Licencia asignada para el área de contabilidad..."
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
                  disabled={
                    !softwareId || !licenciaStock.trim() || isSubmitting
                  }
                  className="h-10 text-xs font-bold text-white bg-[#b33900] hover:bg-[#962f00] rounded-xl cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Asignando...
                    </>
                  ) : (
                    "Asignar Software"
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
                  URL de Factura
                </Label>
                <Input
                  placeholder="ej. https://facturas.acme.com/fac-001.pdf"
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
                  placeholder="Notas de instalación..."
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
                    "Registrar y Asignar"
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
