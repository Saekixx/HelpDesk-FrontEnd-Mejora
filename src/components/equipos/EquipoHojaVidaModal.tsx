import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Monitor,
  QrCode,
  User,
  Building2,
  Clock,
  Cpu,
  HardDrive,
  MemoryStick,
  Zap,
  Plus,
  ArrowLeftRight,
  History,
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
  Printer,
  FileDown,
  Loader2,
  AppWindow,
} from "lucide-react";
import { useEquipoDetail } from "@/hooks/equipo/useEquipos";
import {
  EquipoComponenteHardware,
  EquipoSoftwareAsignado,
} from "@/types/equipo/equipo.type";

export type HojaVidaMode = "full" | "readOnly";

interface EquipoHojaVidaModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipoId: number | string | null;
  mode?: HojaVidaMode;
  onOpenMontarPieza?: (equipoId: number) => void;
  onOpenReemplazarPieza?: (
    equipoId: number,
    componente: EquipoComponenteHardware,
  ) => void;
  onOpenLiberarPieza?: (
    equipoId: number,
    componente: EquipoComponenteHardware,
  ) => void;
  onOpenAgregarSoftware?: (equipoId: number) => void;
  onOpenCambiarLicencia?: (
    equipoId: number,
    software: EquipoSoftwareAsignado,
  ) => void;
  onOpenLiberarSoftware?: (
    equipoId: number,
    software: EquipoSoftwareAsignado,
  ) => void;
}

const formatFecha = (fecha?: string | null) => {
  if (!fecha) return "No registrada";
  const parsed = new Date(fecha);
  if (Number.isNaN(parsed.getTime())) return fecha;
  return parsed.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getHardwareIcon = (tipo?: string) => {
  const normalized = (tipo || "").toUpperCase();
  if (normalized.includes("PROCESADOR") || normalized.includes("CPU")) {
    return <Cpu className="h-4 w-4 text-[#ff5722]" />;
  }
  if (normalized.includes("RAM") || normalized.includes("MEMORIA")) {
    return <MemoryStick className="h-4 w-4 text-[#ff5722]" />;
  }
  if (
    normalized.includes("SSD") ||
    normalized.includes("HDD") ||
    normalized.includes("NVME") ||
    normalized.includes("ALMACENAMIENTO")
  ) {
    return <HardDrive className="h-4 w-4 text-[#ff5722]" />;
  }
  if (normalized.includes("FUENTE") || normalized.includes("PSU")) {
    return <Zap className="h-4 w-4 text-[#ff5722]" />;
  }
  return <Cpu className="h-4 w-4 text-[#ff5722]" />;
};

const getEstadoBadgeClass = (estado?: string) => {
  switch (estado) {
    case "Activo":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "En_Almacen":
    case "En Almacén":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "En_Mantenimiento":
    case "En Mantenimiento":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Retirado":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
};

export function EquipoHojaVidaModal({
  isOpen,
  onClose,
  equipoId,
  mode = "full",
  onOpenMontarPieza,
  onOpenReemplazarPieza,
  onOpenLiberarPieza,
  onOpenAgregarSoftware,
  onOpenCambiarLicencia,
  onOpenLiberarSoftware,
}: EquipoHojaVidaModalProps) {
  const { equipo, isLoading, error } = useEquipoDetail(
    isOpen && equipoId ? equipoId : undefined,
  );

  const [activeTab, setActiveTab] = useState<"hardware" | "software">(
    "hardware",
  );
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<number, boolean>
  >({});

  const isFullMode = mode === "full";

  const togglePasswordVisibility = (idSoftwareEquipos: number) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [idSoftwareEquipos]: !prev[idSoftwareEquipos],
    }));
  };

  const componentesActuales = equipo?.hardware?.componentes_actuales ?? [];
  const historialHardware = equipo?.hardware?.historial ?? [];
  const softwareAsignado = equipo?.software ?? [];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[96vw] sm:max-w-[1200px] max-w-none h-auto max-h-[92dvh] sm:max-h-[92vh] p-0 gap-0 overflow-hidden bg-slate-50 border-slate-200 rounded-2xl flex flex-col">
        {/* 1. CABECERA SUPERIOR */}
        <DialogHeader className="px-4 sm:px-6 py-3 sm:py-4 bg-white border-b border-slate-200/80 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pr-11 sm:pr-8">
            <div className="flex items-start gap-3 sm:gap-3.5 min-w-0">
              <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-orange-50 border border-orange-200/70 flex items-center justify-center shrink-0">
                <Monitor className="h-5 w-5 text-[#ff5722]" />
              </div>
              <div className="space-y-1 text-left min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 tracking-tight break-words">
                    Hoja de Vida:{" "}
                    {equipo?.nombre_equipo ||
                      (equipoId ? `Equipo #${equipoId}` : "Cargando...")}
                  </DialogTitle>
                  {equipo?.estado && (
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-semibold px-2.5 py-0.5 ${getEstadoBadgeClass(equipo.estado)}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5" />
                      {equipo.estado.replace("_", " ").toUpperCase()}
                    </Badge>
                  )}
                  {equipo?.id_equipo && (
                    <Badge
                      variant="secondary"
                      className="text-[11px] font-mono bg-slate-100 text-slate-600"
                    >
                      ID: #EQ-{String(equipo.id_equipo).padStart(4, "0")}
                    </Badge>
                  )}
                </div>
                <DialogDescription className="text-xs text-slate-500">
                  {equipo
                    ? `${equipo.marca_modelo} · ${equipo.tipo}`
                    : "Expediente técnico de componentes físicos y licenciamiento asignado."}
                </DialogDescription>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none min-h-11 sm:h-8 justify-center text-xs font-semibold text-slate-700 border-slate-200 bg-white hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Imprimir
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 sm:flex-none min-h-11 sm:h-8 justify-center text-xs font-semibold text-slate-700 border-slate-200 bg-white hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                onClick={() => window.print()}
              >
                <FileDown className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Exportar PDF
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* 2. CUERPO DINÁMICO AL CONTENIDO */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-3 sm:py-4 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-14 text-slate-500 gap-2">
              <Loader2 className="h-7 w-7 animate-spin text-[#ff5722]" />
              <p className="text-xs font-medium">
                Cargando hoja de vida del equipo...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700 font-medium">
              {error}
            </div>
          ) : equipo ? (
            <>
              {/* TARJETAS DE RESUMEN DEL EQUIPO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-start gap-3 shadow-2xs min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                    <QrCode className="h-4 w-4 text-[#ff5722]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      NÚMERO DE SERIE
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                      {equipo.num_serie || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-start gap-3 shadow-2xs min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-[#ff5722]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      RESPONSABLE
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                      {equipo.trabajador
                        ? `${equipo.trabajador.nombre} ${equipo.trabajador.apellido}`
                        : "Sin Asignar"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {equipo.area?.nombre_area || "Sin área"}
                      {equipo.trabajador
                        ? ` · #TRAB-${equipo.trabajador.id_usuario}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-start gap-3 shadow-2xs min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                    <Building2 className="h-4 w-4 text-[#ff5722]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      UBICACIÓN & SEDE
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                      {equipo.cliente?.nombre_principal || "Sin cliente"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {equipo.sucursal?.nombre_sucursal || "Sin sucursal"}
                      {equipo.sucursal?.direccion
                        ? ` · ${equipo.sucursal.direccion}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-start gap-3 shadow-2xs min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 text-[#ff5722]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      ÚLTIMA / PRÓX. REVISIÓN
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                      {formatFecha(equipo.ult_revision)}
                    </p>
                    <p className="text-[11px] font-medium text-[#ff5722] truncate">
                      Próx: {formatFecha(equipo.rev_programada)}
                    </p>
                  </div>
                </div>
              </div>

              {/* TABS HORIZONTALES EN FILA ÚNICA */}
              <Tabs
                value={activeTab}
                onValueChange={(val) =>
                  setActiveTab(val as "hardware" | "software")
                }
                className="w-full space-y-4 block"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
                  <TabsList className="!flex !flex-row !items-center !w-auto !h-auto bg-transparent p-0 gap-4 sm:gap-6 rounded-none max-w-full overflow-x-auto justify-start">
                    <TabsTrigger
                      value="hardware"
                      className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#ff5722] data-[state=active]:text-[#ff5722] data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 pb-2.5 pt-1 min-h-11 sm:min-h-0 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Cpu className="h-3.5 w-3.5" />
                      <span>Hardware & Componentes</span>
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-1.5 py-0 bg-orange-100 text-[#ff5722] font-semibold"
                      >
                        {componentesActuales.length} piezas
                      </Badge>
                    </TabsTrigger>

                    <TabsTrigger
                      value="software"
                      className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#ff5722] data-[state=active]:text-[#ff5722] data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 pb-2.5 pt-1 min-h-11 sm:min-h-0 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <AppWindow className="h-3.5 w-3.5" />
                      <span>Software & Licencias</span>
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-1.5 py-0 bg-slate-200/80 text-slate-700 font-semibold"
                      >
                        {softwareAsignado.length} activas
                      </Badge>
                    </TabsTrigger>
                  </TabsList>

                  <div className="hidden sm:flex items-center gap-1.5 pb-2 text-[11px] text-slate-400 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>SLA Soporte Enterprise v1.0</span>
                  </div>
                </div>

                {/* TAB 1: HARDWARE & COMPONENTES */}
                <TabsContent value="hardware" className="mt-0 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <h3 className="text-sm font-bold text-slate-900">
                          Hardware Actual Instalado (En Uso)
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Componentes físicos operativos y validados en el equipo.
                      </p>
                    </div>

                    {isFullMode && (
                      <Button
                        type="button"
                        onClick={() => onOpenMontarPieza?.(equipo.id_equipo)}
                        className="w-full sm:w-auto bg-[#b33900] hover:bg-[#962f00] text-white font-bold text-xs h-11 sm:h-9 px-4 rounded-xl shadow-2xs cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Plus className="h-4 w-4 mr-1.5" />
                        Montar / Agregar Pieza
                      </Button>
                    )}
                  </div>

                  {/* Tabla Componentes Actuales con scroll condicional */}
                  <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs">
                    <div className="max-h-[240px] overflow-y-auto overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-slate-50/95 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              COMPONENTE / TIPO
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              MARCA, MODELO & SERIE
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              PROVEEDOR / FACTURA
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              INSTALACIÓN
                            </th>
                            {isFullMode && (
                              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                                ACCIONES
                              </th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {componentesActuales.length === 0 ? (
                            <tr>
                              <td
                                colSpan={isFullMode ? 5 : 4}
                                className="py-4 text-center text-slate-400"
                              >
                                No hay componentes de hardware registrados
                                actualmente en este equipo.
                              </td>
                            </tr>
                          ) : (
                            componentesActuales.map((comp) => (
                              <tr
                                key={comp.id_RH}
                                className="hover:bg-slate-50/60 transition-colors"
                              >
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                                      {getHardwareIcon(comp.tipo_componente)}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-bold text-slate-800 whitespace-nowrap">
                                        {comp.tipo_componente.replace(
                                          /_/g,
                                          " ",
                                        )}
                                      </p>
                                      {comp.motivo_instalacion && (
                                        <p className="text-[11px] text-slate-400 truncate max-w-[220px]">
                                          {comp.motivo_instalacion}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </td>

                                <td className="py-3 px-4">
                                  <p className="font-semibold text-slate-800 whitespace-nowrap">
                                    {comp.marca_modelo}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 whitespace-nowrap">
                                    {comp.numero_serie}
                                  </p>
                                </td>

                                <td className="py-3 px-4">
                                  <p className="font-medium text-slate-700 whitespace-nowrap">
                                    {comp.proveedor || "Sin proveedor"}
                                  </p>
                                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 whitespace-nowrap">
                                    {comp.url_factura || "Sin factura"}
                                  </p>
                                </td>

                                <td className="py-3 px-4">
                                  <p className="font-semibold text-slate-800 whitespace-nowrap">
                                    {formatFecha(comp.fecha_instalacion)}
                                  </p>
                                  {comp.salud_smart && (
                                    <p className="text-[11px] font-semibold text-emerald-600 mt-0.5 whitespace-nowrap">
                                      {comp.salud_smart}
                                    </p>
                                  )}
                                </td>

                                {isFullMode && (
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center justify-end gap-1.5">
                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          onOpenReemplazarPieza?.(
                                            equipo.id_equipo,
                                            comp,
                                          )
                                        }
                                        className="min-h-10 sm:h-8 text-xs font-semibold text-[#b33900] bg-orange-50/70 border-orange-200/80 hover:bg-orange-100/80 rounded-lg cursor-pointer"
                                      >
                                        <ArrowLeftRight className="h-3.5 w-3.5 mr-1.5" />
                                        Reemplazar
                                      </Button>

                                      <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          onOpenLiberarPieza?.(
                                            equipo.id_equipo,
                                            comp,
                                          )
                                        }
                                        className="min-h-10 sm:h-8 text-xs font-semibold text-slate-600 bg-slate-50 border-slate-200 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/60 rounded-lg cursor-pointer"
                                        title="Liberar componente del equipo"
                                      >
                                        <LogOut className="h-3.5 w-3.5 mr-1.5" />
                                        Liberar
                                      </Button>
                                    </div>
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Historial de Hardware Retirado con scroll condicional */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 text-slate-500" />
                      <h4 className="text-xs font-bold text-slate-700">
                        Historial de Hardware Retirado (Anterior)
                      </h4>
                      <Badge
                        variant="secondary"
                        className="text-[10px] bg-slate-200/80 text-slate-600"
                      >
                        {historialHardware.length} componentes archivados
                      </Badge>
                    </div>

                    <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs">
                      <div className="max-h-[190px] overflow-y-auto overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="sticky top-0 z-10">
                            <tr className="bg-slate-50/95 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="py-2.5 px-4 whitespace-nowrap">
                                COMPONENTE RETIRADO
                              </th>
                              <th className="py-2.5 px-4 whitespace-nowrap">
                                NÚMERO DE SERIE
                              </th>
                              <th className="py-2.5 px-4 whitespace-nowrap">
                                PROVEEDOR
                              </th>
                              <th className="py-2.5 px-4 whitespace-nowrap">
                                FECHA / MOTIVO DE RETIRO
                              </th>
                              <th className="py-2.5 px-4 whitespace-nowrap">
                                TÉCNICO RESP.
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-xs">
                            {historialHardware.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={5}
                                  className="py-3.5 text-center text-slate-400"
                                >
                                  Sin componentes retirados en el historial.
                                </td>
                              </tr>
                            ) : (
                              historialHardware.map((hist) => (
                                <tr
                                  key={hist.id_RH}
                                  className="hover:bg-slate-50/50"
                                >
                                  <td className="py-3 px-4">
                                    <div className="flex items-start gap-2">
                                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                                      <div>
                                        <p className="font-semibold text-slate-700 whitespace-nowrap">
                                          {hist.marca_modelo}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                          {hist.tipo_componente.replace(
                                            /_/g,
                                            " ",
                                          )}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                                    {hist.numero_serie}
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                    {hist.proveedor || "N/A"}
                                  </td>
                                  <td className="py-3 px-4">
                                    <p className="font-semibold text-slate-700 whitespace-nowrap">
                                      {formatFecha(hist.fecha_instalacion)}
                                    </p>
                                    {hist.motivo_instalacion && (
                                      <p className="text-[11px] text-slate-500 mt-0.5">
                                        {hist.motivo_instalacion}
                                      </p>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                                    {hist.tecnico_responsable
                                      ? `${hist.tecnico_responsable.nombre} ${hist.tecnico_responsable.apellido}`
                                      : "N/A"}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* TAB 2: SOFTWARE & LICENCIAS */}
                <TabsContent value="software" className="mt-0 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#ff5722]" />
                        <h3 className="text-sm font-bold text-slate-900">
                          Licencias de Software y Cuentas Asignadas
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Claves corporativas activas vinculadas a este equipo.
                      </p>
                    </div>

                    {isFullMode && (
                      <Button
                        type="button"
                        onClick={() =>
                          onOpenAgregarSoftware?.(equipo.id_equipo)
                        }
                        className="w-full sm:w-auto bg-[#b33900] hover:bg-[#962f00] text-white font-bold text-xs h-11 sm:h-9 px-4 rounded-xl shadow-2xs cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        <Plus className="h-4 w-4 mr-1.5" />
                        Agregar Software
                      </Button>
                    )}
                  </div>

                  {/* Tabla Software con scroll condicional */}
                  <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs">
                    <div className="max-h-[360px] overflow-y-auto overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-slate-50/95 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              SOFTWARE / APLICACIÓN
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              LICENCIA / KEY ASIGNADA
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              CORREO / CUENTA ASOCIADA
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              CREDENCIAL / CONTRASEÑA
                            </th>
                            <th className="py-2.5 px-4 whitespace-nowrap">
                              VIGENCIA / CADUCIDAD
                            </th>
                            {isFullMode && (
                              <th className="py-2.5 px-4 text-right whitespace-nowrap">
                                ACCIONES
                              </th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {softwareAsignado.length === 0 ? (
                            <tr>
                              <td
                                colSpan={isFullMode ? 6 : 5}
                                className="py-5 text-center text-slate-400"
                              >
                                No hay licencias de software vinculadas a este
                                equipo.
                              </td>
                            </tr>
                          ) : (
                            softwareAsignado.map((sw) => {
                              const isPwdVisible =
                                !!visiblePasswords[sw.id_software_equipos];
                              const hasRealPassword =
                                Boolean(sw.password_enc) &&
                                sw.password_enc !== "**********";

                              return (
                                <tr
                                  key={sw.id_software_equipos}
                                  className="hover:bg-slate-50/60 transition-colors"
                                >
                                  <td className="py-3 px-4">
                                    <div className="flex items-start gap-3">
                                      <div className="h-8 w-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
                                        <AppWindow className="h-4 w-4 text-[#ff5722]" />
                                      </div>
                                      <div>
                                        <p className="font-bold text-slate-800 whitespace-nowrap">
                                          {sw.nombre_software}
                                        </p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">
                                          {sw.categoria || "General"}
                                        </p>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <code className="inline-block bg-slate-100 border border-slate-200/80 text-slate-700 font-mono text-[11px] px-2.5 py-1 rounded-md">
                                      {sw.licencia_asignada || "Sin clave"}
                                    </code>
                                  </td>

                                  <td className="py-3 px-4">
                                    <p className="font-semibold text-slate-800 whitespace-nowrap">
                                      {sw.correo_asociado || "N/A"}
                                    </p>
                                    {sw.observaciones && (
                                      <p className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[190px]">
                                        {sw.observaciones}
                                      </p>
                                    )}
                                  </td>

                                  <td className="py-3 px-4 whitespace-nowrap">
                                    {sw.password_enc ? (
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-mono text-xs text-slate-700 max-w-[120px] truncate">
                                          {isPwdVisible
                                            ? sw.password_enc
                                            : "••••••••••••"}
                                        </span>
                                        {hasRealPassword && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                              togglePasswordVisibility(
                                                sw.id_software_equipos,
                                              )
                                            }
                                            className="h-10 w-10 sm:h-7 sm:w-7 text-slate-400 hover:text-slate-700 cursor-pointer"
                                            title={
                                              isPwdVisible
                                                ? "Ocultar credencial"
                                                : "Mostrar credencial"
                                            }
                                          >
                                            {isPwdVisible ? (
                                              <EyeOff className="h-3.5 w-3.5" />
                                            ) : (
                                              <Eye className="h-3.5 w-3.5" />
                                            )}
                                          </Button>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[11px] italic text-slate-400">
                                        N/A (Sin credencial)
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <p className="font-semibold text-slate-800">
                                      {sw.vencimiento
                                        ? formatFecha(sw.vencimiento)
                                        : "Indefinida"}
                                    </p>
                                    <p className="text-[11px] font-medium text-emerald-600 mt-0.5">
                                      {sw.tipo_licencia.replace(/_/g, " ")}
                                    </p>
                                  </td>

                                  {isFullMode && (
                                    <td className="py-3 px-4 text-right whitespace-nowrap">
                                      <div className="inline-flex items-center justify-end gap-1.5">
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="icon"
                                          onClick={() =>
                                            onOpenCambiarLicencia?.(
                                              equipo.id_equipo,
                                              sw,
                                            )
                                          }
                                          className="h-10 w-10 sm:h-8 sm:w-8 border-slate-200 text-slate-600 hover:text-[#b33900] hover:border-orange-200 hover:bg-orange-50/60 rounded-lg cursor-pointer"
                                          title="Cambiar licencia"
                                        >
                                          <KeyRound className="h-3.5 w-3.5" />
                                        </Button>

                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="icon"
                                          onClick={() =>
                                            onOpenLiberarSoftware?.(
                                              equipo.id_equipo,
                                              sw,
                                            )
                                          }
                                          className="h-10 w-10 sm:h-8 sm:w-8 border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/60 rounded-lg cursor-pointer"
                                          title="Liberar software del equipo"
                                        >
                                          <LogOut className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>
                                    </td>
                                  )}
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </>
          ) : null}
        </div>

        {/* 3. PIE DEL MODAL */}
        <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] text-slate-400 text-center sm:text-left">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Sistema de Auditoría de Inventario - HelpDesk IT</span>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto min-h-11 sm:h-9 justify-center px-4 text-xs font-semibold text-slate-700 border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            Cerrar Expediente
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
