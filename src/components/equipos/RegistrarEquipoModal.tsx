import { useState, useEffect, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusSquare, Search, Check, X, Loader2, UserMinus } from "lucide-react";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import {
  createEquipoSchema,
  CreateEquipoFormValues,
} from "@/schema/equipo/equipo.schema";
import { CreateEquipoDTO } from "@/types/equipo/equipo.requets.type";

interface RegistrarEquipoModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSubmitting?: boolean;
  onConfirm: (data: CreateEquipoDTO) => Promise<void> | void;
}

const TIPOS_EQUIPO_OPTIONS = [
  { label: "Laptop / Portátil", value: "Laptop" },
  { label: "Desktop", value: "Desktop" },
  { label: "Servidor", value: "Servidor" },
  { label: "Impresora / Multifuncional", value: "Impresora" },
  { label: "Otro", value: "Otro" },
];

export function RegistrarEquipoModal({
  isOpen,
  onClose,
  isSubmitting = false,
  onConfirm,
}: RegistrarEquipoModalProps) {
  const {
    clientes,
    sucursales,
    areas,
    trabajadores,
    setSelectedClienteId,
    setSelectedSucursalId,
    setSelectedAreaId,
    loading,
  } = useCatalogOptions();

  const [searchTrabajador, setSearchTrabajador] = useState("");
  const [isTrabajadorOpen, setIsTrabajadorOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateEquipoFormValues>({
    resolver: zodResolver(createEquipoSchema),
    defaultValues: {
      nombre_equipo: "",
      num_serie: "",
      tipo: "Laptop",
      marca_modelo: "",
      id_cliente: 0,
      id_sucursal: 0,
      id_area: 0,
      id_trabajador: null,
    },
  });

  const watchedClienteId = watch("id_cliente");
  const watchedSucursalId = watch("id_sucursal");
  const watchedTrabajadorId = watch("id_trabajador");

  useEffect(() => {
    if (!isOpen) {
      reset({
        nombre_equipo: "",
        num_serie: "",
        tipo: "Laptop",
        marca_modelo: "",
        id_cliente: 0,
        id_sucursal: 0,
        id_area: 0,
        id_trabajador: null,
      });
      setSearchTrabajador("");
      setIsTrabajadorOpen(false);
      setSelectedClienteId(null);
      setSelectedSucursalId(null);
      setSelectedAreaId(null);
    }
  }, [
    isOpen,
    reset,
    setSelectedClienteId,
    setSelectedSucursalId,
    setSelectedAreaId,
  ]);

  const filteredTrabajadores = useMemo(() => {
    const query = searchTrabajador.trim().toLowerCase();
    if (!query) return trabajadores;
    return trabajadores.filter((t) => t.label.toLowerCase().includes(query));
  }, [trabajadores, searchTrabajador]);

  const selectedTrabajadorOption = useMemo(
    () => trabajadores.find((t) => t.value === watchedTrabajadorId) ?? null,
    [trabajadores, watchedTrabajadorId],
  );

  const onSubmit = async (values: CreateEquipoFormValues) => {
    const payload: CreateEquipoDTO = {
      nombre_equipo: values.nombre_equipo.trim(),
      num_serie: values.num_serie.trim(),
      tipo: values.tipo.trim(),
      marca_modelo: values.marca_modelo.trim(),
      id_cliente: values.id_cliente,
      id_sucursal: values.id_sucursal,
      id_area: values.id_area,
      ...(values.id_trabajador ? { id_trabajador: values.id_trabajador } : {}),
    };

    await onConfirm(payload);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[620px] p-0 gap-0 overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-xl">
        <DialogHeader className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 border border-orange-200/70 flex items-center justify-center shrink-0">
              <PlusSquare className="h-5 w-5 text-[#b33900]" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Registrar Equipo
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Ingresa las especificaciones y asignación inicial del equipo.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-4">
          {/* Fila 1: Tag de Activo & Número de Serie */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="nombre-equipo"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-600"
              >
                TAG DE ACTIVO <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="nombre-equipo"
                placeholder="ej. EQ-DELL-9002"
                disabled={isSubmitting}
                {...register("nombre_equipo")}
                className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl focus-visible:ring-[#b33900]"
              />
              {errors.nombre_equipo && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.nombre_equipo.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="num-serie"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-600"
              >
                NÚMERO DE SERIE (SN) <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="num-serie"
                placeholder="ej. 883A-KD01-MX"
                disabled={isSubmitting}
                {...register("num_serie")}
                className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl focus-visible:ring-[#b33900]"
              />
              {errors.num_serie && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.num_serie.message}
                </p>
              )}
            </div>
          </div>

          {/* Fila 2: Tipo de Equipo & Marca y Modelo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                TIPO DE EQUIPO <span className="text-rose-500">*</span>
              </Label>
              <Controller
                name="tipo"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    disabled={isSubmitting}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl cursor-pointer">
                      <SelectValue placeholder="Seleccionar tipo">
                        {TIPOS_EQUIPO_OPTIONS.find(
                          (opt) => opt.value === field.value,
                        )?.label || undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TIPOS_EQUIPO_OPTIONS.map((opt) => (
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
              {errors.tipo && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.tipo.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="marca-modelo"
                className="text-[11px] font-bold uppercase tracking-wider text-slate-600"
              >
                MARCA & MODELO <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="marca-modelo"
                placeholder="ej. Dell Latitude 5540"
                disabled={isSubmitting}
                {...register("marca_modelo")}
                className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl focus-visible:ring-[#b33900]"
              />
              {errors.marca_modelo && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.marca_modelo.message}
                </p>
              )}
            </div>
          </div>

          {/* Fila 3: Cliente Asociado & Sucursal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                CLIENTE ASOCIADO <span className="text-rose-500">*</span>
              </Label>
              <Controller
                name="id_cliente"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    disabled={loading.clientes || isSubmitting}
                    onValueChange={(val) => {
                      const numVal = Number(val);
                      field.onChange(numVal);
                      setValue("id_sucursal", 0);
                      setValue("id_area", 0);
                      setValue("id_trabajador", null);
                      setSearchTrabajador("");
                      setSelectedClienteId(numVal || null);
                      setSelectedSucursalId(null);
                      setSelectedAreaId(null);
                    }}
                  >
                    <SelectTrigger className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl cursor-pointer">
                      <SelectValue
                        placeholder={
                          loading.clientes
                            ? "Cargando..."
                            : "Seleccionar Cliente"
                        }
                      >
                        {clientes.find(
                          (cli) => String(cli.value) === String(field.value),
                        )?.label || undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {clientes.map((cli) => (
                        <SelectItem
                          key={cli.value}
                          value={String(cli.value)}
                          className="text-xs cursor-pointer"
                        >
                          {cli.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.id_cliente && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.id_cliente.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                SUCURSAL / UBICACIÓN FÍSICA{" "}
                <span className="text-rose-500">*</span>
              </Label>
              <Controller
                name="id_sucursal"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    disabled={
                      !watchedClienteId || loading.sucursales || isSubmitting
                    }
                    onValueChange={(val) => {
                      const numVal = Number(val);
                      field.onChange(numVal);
                      setValue("id_area", 0);
                      setValue("id_trabajador", null);
                      setSearchTrabajador("");
                      setSelectedSucursalId(numVal || null);
                      setSelectedAreaId(null);
                    }}
                  >
                    <SelectTrigger className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl cursor-pointer">
                      <SelectValue
                        placeholder={
                          !watchedClienteId
                            ? "Primero elija un cliente"
                            : loading.sucursales
                              ? "Cargando..."
                              : "Seleccionar Sucursal"
                        }
                      >
                        {sucursales.find(
                          (suc) => String(suc.value) === String(field.value),
                        )?.label || undefined}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {sucursales.map((suc) => (
                        <SelectItem
                          key={suc.value}
                          value={String(suc.value)}
                          className="text-xs cursor-pointer"
                        >
                          {suc.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.id_sucursal && (
                <p className="text-[11px] font-medium text-rose-600">
                  {errors.id_sucursal.message}
                </p>
              )}
            </div>
          </div>

          {/* Fila 4: Área / Departamento */}
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              ÁREA / DEPARTAMENTO <span className="text-rose-500">*</span>
            </Label>
            <Controller
              name="id_area"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ""}
                  disabled={!watchedSucursalId || loading.areas || isSubmitting}
                  onValueChange={(val) => {
                    const numVal = Number(val);
                    field.onChange(numVal);
                    setSelectedAreaId(numVal || null);
                  }}
                >
                  <SelectTrigger className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl cursor-pointer">
                    <SelectValue
                      placeholder={
                        !watchedSucursalId
                          ? "Primero elija una sucursal"
                          : loading.areas
                            ? "Cargando..."
                            : "Seleccionar Área"
                      }
                    >
                      {areas.find(
                        (ar) => String(ar.value) === String(field.value),
                      )?.label || undefined}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {areas.map((ar) => (
                      <SelectItem
                        key={ar.value}
                        value={String(ar.value)}
                        className="text-xs cursor-pointer"
                      >
                        {ar.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.id_area && (
              <p className="text-[11px] font-medium text-rose-600">
                {errors.id_area.message}
              </p>
            )}
          </div>

          {/* Fila 5: Responsable / Asignado (Opcional con búsqueda por nombre) */}
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              RESPONSABLE / ASIGNADO{" "}
              <span className="text-slate-400 font-normal normal-case">
                (Opcional — si se omite queda En Almacén)
              </span>
            </Label>

            <div className="relative">
              <div className="relative flex items-center">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
                <Input
                  type="text"
                  placeholder={
                    !watchedClienteId
                      ? "Sin Asignar (En Stock / Almacén)"
                      : loading.trabajadores
                        ? "Cargando trabajadores..."
                        : "Sin Asignar (En Stock / Almacén) — o buscar por nombre..."
                  }
                  value={
                    selectedTrabajadorOption && !isTrabajadorOpen
                      ? selectedTrabajadorOption.label
                      : searchTrabajador
                  }
                  disabled={
                    !watchedClienteId || loading.trabajadores || isSubmitting
                  }
                  onFocus={() => {
                    if (watchedClienteId) {
                      setIsTrabajadorOpen(true);
                      if (selectedTrabajadorOption) {
                        setSearchTrabajador("");
                      }
                    }
                  }}
                  onChange={(e) => {
                    setSearchTrabajador(e.target.value);
                    setIsTrabajadorOpen(true);
                    if (watchedTrabajadorId) {
                      setValue("id_trabajador", null);
                    }
                  }}
                  className="pl-9 pr-9 h-10 text-xs bg-slate-50/70 border-slate-200 rounded-xl focus-visible:ring-[#b33900]"
                />
                {(watchedTrabajadorId || searchTrabajador) && (
                  <button
                    type="button"
                    onClick={() => {
                      setValue("id_trabajador", null);
                      setSearchTrabajador("");
                      setIsTrabajadorOpen(false);
                    }}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="Dejar sin asignar"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {isTrabajadorOpen && watchedClienteId > 0 && (
                <div className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-lg max-h-44 overflow-y-auto z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setValue("id_trabajador", null);
                      setSearchTrabajador("");
                      setIsTrabajadorOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 border-b border-slate-100 cursor-pointer ${
                      !watchedTrabajadorId
                        ? "bg-orange-50/70 text-[#b33900] font-bold"
                        : "text-slate-600 hover:bg-slate-50 font-medium"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <UserMinus className="h-3.5 w-3.5 text-slate-400" />
                      Sin Asignar (En Stock / Almacén)
                    </span>
                    {!watchedTrabajadorId && (
                      <Check className="h-3.5 w-3.5 text-[#b33900]" />
                    )}
                  </button>

                  {loading.trabajadores ? (
                    <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-[#b33900]" />
                      <span>Cargando trabajadores...</span>
                    </div>
                  ) : filteredTrabajadores.length === 0 ? (
                    <div className="py-3 px-3 text-center text-xs text-slate-400">
                      No hay trabajadores coincidentes.
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100 py-1">
                      {filteredTrabajadores.map((trab) => {
                        const isSelected = trab.value === watchedTrabajadorId;
                        return (
                          <li key={trab.value}>
                            <button
                              type="button"
                              onClick={() => {
                                setValue("id_trabajador", trab.value);
                                setSearchTrabajador(trab.label);
                                setIsTrabajadorOpen(false);
                              }}
                              className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 cursor-pointer ${
                                isSelected
                                  ? "bg-orange-50/80 text-[#b33900] font-bold"
                                  : "text-slate-700 hover:bg-slate-50 font-medium"
                              }`}
                            >
                              <span className="truncate">{trab.label}</span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-[#b33900] shrink-0" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="w-full sm:w-auto h-10 px-5 text-xs font-bold text-slate-700 border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto h-10 px-5 text-xs font-bold text-white bg-[#b33900] hover:bg-[#962f00] rounded-xl shadow-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar y Registrar Activo"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
