import { useState, useEffect, useMemo } from "react";
import { TableFiltersBar } from "@/components/table/TableFiltersBar";
import { DataTableContainer } from "@/components/table/DataTableContainer";
import { TablePaginationBar } from "@/components/table/TablePaginationBar";
import { Layers, UserCheck, Package, Plus, Download } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import { useEquipos } from "@/hooks/equipo/useEquipos";
import { useEquipoMutations } from "@/hooks/equipo/useEquipoMutations";
import {
  EquipoBackendItem,
  EquipoComponenteHardware,
  EquipoSoftwareAsignado,
  EquipoTableItem,
  GetEquiposParams,
} from "@/types/equipo/equipo.type";
import {
  AssignEquipoDTO,
  AsignarSoftwareStockDTO,
  CreateEquipoDTO,
  MontarComponenteStockDTO,
  ReemplazarComponenteStockDTO,
  ReemplazarSoftwareStockDTO,
  RegistrarAsignarSoftwareDTO,
  RegistrarInstalarComponenteDTO,
  RegistrarReemplazarComponenteDTO,
  RegistrarReemplazarSoftwareDTO,
} from "@/types/equipo/equipo.requets.type";
import { getEquiposColumns } from "@/modules/administrador/components/equipos/EquiposColumns";
import { mapEquipoToTableItem } from "@/shared/utils/equipo-table-mapper";
import { EquipoHojaVidaModal } from "@/components/equipos/EquipoHojaVidaModal";
import { AsignarEquipoModal } from "@/components/equipos/AsignarEquipoModal";
import { ConfirmStatusModal } from "@/components/ConfirmStatusModal";
import { RegistrarEquipoModal } from "@/components/equipos/RegistrarEquipoModal";
import {
  ComponenteActualInfo,
  ReemplazarPiezaModal,
} from "@/components/equipos/ReemplazarPiezaModal";
import {
  ReemplazarSoftwareModal,
  SoftwareAsignadoInfo,
} from "@/components/equipos/ReemplazarSoftwareModal";
import { releaseSoftwareAssignment } from "@/services/software/software.service";
import { AgregarSoftwareModal } from "@/components/equipos/AgregarSoftwareModal";
import { LiberarSoftwareModal } from "@/components/equipos/LiberarSoftwareModal";
import { LiberarPiezaModal } from "@/components/equipos/LiberarPiezaModal";
import { MontarPiezaModal } from "@/components/equipos/MontarPiezaModal";
import { useHardwareMutations } from "@/hooks/hardware/useHardwareMutations";
import { getMutationErrorMessage } from "@/lib/mutation-error";
import type { TransitionHardwareDTO } from "@/types/hardware/hardware.request";

export interface EquiposManagerProps {
  /** Filtros/alcance iniciales aplicados al listado (p. ej. por rol). */
  initialParams?: GetEquiposParams;
  /** Habilita el registro de nuevos equipos. En backend solo lo permite ADMINISTRADOR. */
  canCreate?: boolean;
  category?: string;
  description?: string;
}

/**
 * Contenido completo del módulo de Equipos. Se comparte entre el rol
 * Administrador y Soporte Remoto para no duplicar la lógica de tablas,
 * filtros, hoja de vida y sub-modales.
 */
export function EquiposManager({
  initialParams,
  canCreate = true,
  category = "GESTIÓN DE INFRAESTRUCTURA & IT · Asset Manager v2.4",
  description = "Gestión y seguimiento de equipos de cómputo, componentes instalados y asignaciones a trabajadores.",
}: EquiposManagerProps) {
  const {
    equiposList,
    meta,
    queryParams,
    limit,
    isLoading,
    error,
    updateQuery,
    setPage,
    setLimit,
    resetQuery,
    refetch,
  } = useEquipos({ initialParams });

  const {
    crearEquipo,
    asignarEquipo,
    liberarEquipo,
    toggleEquipoEstado,
    montarComponenteStock,
    registrarInstalarComponente,
    reemplazarComponenteStock,
    registrarReemplazarComponente,
    asignarSoftwareStock,
    registrarAsignarSoftware,
    reemplazarSoftwareStock,
    registrarReemplazarSoftware,
    isSubmitting,
  } = useEquipoMutations();

  const [isReleasingSoftware, setIsReleasingSoftware] = useState(false);

  const {
    transicionHardware,
    isSubmitting: isLiberatingPieza,
  } = useHardwareMutations();

  // Estado del modal Registrar Equipo
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Estado del modal de Hoja de Vida
  const [isHojaVidaOpen, setIsHojaVidaOpen] = useState(false);
  const [selectedEquipoId, setSelectedEquipoId] = useState<string | null>(null);
  const [hojaVidaRefreshKey, setHojaVidaRefreshKey] = useState(0);

  // Estados para Asignar, Liberar y Activar/Desactivar Equipo
  const [equipoToAssign, setEquipoToAssign] =
    useState<EquipoBackendItem | null>(null);
  const [equipoToRelease, setEquipoToRelease] =
    useState<EquipoBackendItem | null>(null);
  const [equipoToToggleStatus, setEquipoToToggleStatus] =
    useState<EquipoBackendItem | null>(null);

  // Estados para Sub-Modales de Hardware y Software en Hoja de Vida
  const [montarPiezaTarget, setMontarPiezaTarget] = useState<{
    equipoId: string;
    sucursalId?: number | null;
    equipoNombre?: string;
  } | null>(null);

  const [reemplazarPiezaTarget, setReemplazarPiezaTarget] = useState<{
    equipoId: string;
    componente: ComponenteActualInfo;
  } | null>(null);

  const [liberarPiezaTarget, setLiberarPiezaTarget] =
    useState<ComponenteActualInfo | null>(null);

  const [agregarSoftwareTarget, setAgregarSoftwareTarget] = useState<{
    equipoId: string;
    sucursalId?: number | null;
    equipoNombre?: string;
  } | null>(null);

  const [reemplazarSoftwareTarget, setReemplazarSoftwareTarget] = useState<{
    equipoId: string;
    sucursalId?: number | null;
    software: SoftwareAsignadoInfo;
  } | null>(null);

  const [liberarSoftwareTarget, setLiberarSoftwareTarget] = useState<{
    equipoId: string;
    software: SoftwareAsignadoInfo;
  } | null>(null);

  // Catálogos globales en cascada (Clientes -> Sucursales -> Áreas + opciones de Hardware/Software)
  const {
    clientes,
    sucursales,
    areas,
    getSoftwareOptions,
    setSelectedClienteId,
    setSelectedSucursalId,
  } = useCatalogOptions();

  // Estados locales para filtros en cascada
  const [selectedEmpresaFilter, setSelectedEmpresaFilter] = useState<
    number | null
  >(null);
  const [selectedSucursalFilter, setSelectedSucursalFilter] = useState<
    number | null
  >(null);

  useEffect(() => {
    setSelectedClienteId(selectedEmpresaFilter);
    setSelectedSucursalFilter(null);
    setSelectedSucursalId(null);
  }, [selectedEmpresaFilter, setSelectedClienteId, setSelectedSucursalId]);

  useEffect(() => {
    setSelectedSucursalId(selectedSucursalFilter);
  }, [selectedSucursalFilter, setSelectedSucursalId]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const [, setPendingFilters] = useState<Record<string, unknown>>({});

  const estadosOptions = [
    { label: "Activo", value: "Activo" },
    { label: "En Almacén", value: "En_Almacen" },
    { label: "En Mantenimiento", value: "En_Mantenimiento" },
    { label: "Retirado", value: "Retirado" },
  ];

  const asignacionOptions = [
    { label: "Asignados", value: "Asignados" },
    { label: "Sin Asignar", value: "Sin Asignar" },
  ];

  const mappedEquipos: EquipoTableItem[] = useMemo(() => {
    return equiposList.map(mapEquipoToTableItem);
  }, [equiposList]);

  const asignadosCount = useMemo(
    () =>
      equiposList.filter((eq) => Boolean(eq.trabajador || eq.id_trabajador))
        .length,
    [equiposList],
  );

  const almacenCount = useMemo(
    () =>
      equiposList.filter(
        (eq) => eq.estado === "En_Almacen" || eq.estado === "En Almacén",
      ).length,
    [equiposList],
  );

  const syncAfterMutation = () => {
    refetch?.();
    setHojaVidaRefreshKey((prev) => prev + 1);
  };

  const getEquipoContext = (equipoId: string) => {
    const raw = equiposList.find((eq) => String(eq.id_equipo) === equipoId);
    return {
      sucursalId: raw?.id_sucursal ?? null,
      equipoNombre: raw?.nombre_equipo,
    };
  };

  const handleViewDetail = (item: EquipoTableItem) => {
    setSelectedEquipoId(item.id_equipo);
    setIsHojaVidaOpen(true);
  };

  const handleToggleAssign = (item: EquipoTableItem) => {
    const rawEquipo = equiposList.find(
      (eq) => String(eq.id_equipo) === item.id_equipo,
    );
    if (!rawEquipo) return;

    if (item.is_assigned) {
      setEquipoToRelease(rawEquipo);
    } else {
      setEquipoToAssign(rawEquipo);
    }
  };

  const handleConfirmAssign = async (
    equipoId: number,
    data: AssignEquipoDTO,
  ) => {
    try {
      const res = await asignarEquipo(equipoId, data);
      toast.success(res?.message || "Equipo asignado exitosamente.");
      setEquipoToAssign(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo asignar el equipo.",
      );
    }
  };

  const handleConfirmRelease = async () => {
    if (!equipoToRelease) return;
    try {
      const res = await liberarEquipo(equipoToRelease.id_equipo);
      toast.success(res?.message || "Equipo liberado exitosamente.");
      setEquipoToRelease(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo liberar el equipo.",
      );
    }
  };

  const handleToggleStatus = (item: EquipoTableItem) => {
    const rawEquipo = equiposList.find(
      (eq) => String(eq.id_equipo) === item.id_equipo,
    );
    if (!rawEquipo) return;
    setEquipoToToggleStatus(rawEquipo);
  };

  const handleConfirmToggleStatus = async () => {
    if (!equipoToToggleStatus) return;
    try {
      const res = await toggleEquipoEstado(equipoToToggleStatus.id_equipo);
      toast.success(
        res?.message || "Estado del equipo actualizado exitosamente.",
      );
      setEquipoToToggleStatus(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "No se pudo actualizar el estado del equipo.",
      );
    }
  };

  const handleOpenCreate = () => {
    setIsCreateOpen(true);
  };

  const handleConfirmCreate = async (data: CreateEquipoDTO) => {
    try {
      const res = await crearEquipo(data);
      toast.success(res?.message || "Equipo registrado exitosamente.");
      setIsCreateOpen(false);
      refetch?.();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo registrar el equipo.",
      );
    }
  };

  // --- HANDLERS HARDWARE ---
  const handleOpenMontarPieza = (equipoId: number) => {
    const idStr = String(equipoId);
    const ctx = getEquipoContext(idStr);
    setMontarPiezaTarget({ equipoId: idStr, ...ctx });
  };

  const handleConfirmMontarStock = async (
    equipoId: number | string,
    data: MontarComponenteStockDTO,
  ) => {
    try {
      const res = await montarComponenteStock(equipoId, data);
      toast.success(res?.message || "Componente montado exitosamente.");
      setMontarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo montar el componente.",
      );
    }
  };

  const handleConfirmRegistrarInstalar = async (
    equipoId: number | string,
    data: RegistrarInstalarComponenteDTO,
  ) => {
    try {
      const res = await registrarInstalarComponente(equipoId, data);
      toast.success(
        res?.message || "Componente registrado e instalado exitosamente.",
      );
      setMontarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "No se pudo registrar e instalar el componente.",
      );
    }
  };

  const handleOpenReemplazarPieza = (
    equipoId: number,
    comp: EquipoComponenteHardware,
  ) => {
    setReemplazarPiezaTarget({
      equipoId: String(equipoId),
      componente: {
        id_hardware: comp.id_hardware,
        marca_modelo: comp.marca_modelo,
        tipo_componente: comp.tipo_componente,
        numero_serie: comp.numero_serie,
      },
    });
  };

  const handleOpenLiberarPieza = (
    _equipoId: number,
    comp: EquipoComponenteHardware,
  ) => {
    setLiberarPiezaTarget({
      id_hardware: comp.id_hardware,
      marca_modelo: comp.marca_modelo,
      tipo_componente: comp.tipo_componente,
      numero_serie: comp.numero_serie,
    });
  };

  const handleConfirmLiberarPieza = async (
    idHardware: number | string,
    data: TransitionHardwareDTO,
  ) => {
    try {
      await transicionHardware(idHardware, data);
      toast.success("Componente liberado exitosamente.");
      setLiberarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: unknown) {
      toast.error(
        getMutationErrorMessage(err, "No se pudo liberar el componente."),
      );
    }
  };

  const handleConfirmReemplazarStock = async (
    equipoId: number | string,
    idHardwareActual: number | string,
    data: ReemplazarComponenteStockDTO,
  ) => {
    try {
      const res = await reemplazarComponenteStock(
        equipoId,
        idHardwareActual,
        data,
      );
      toast.success(res?.message || "Componente reemplazado exitosamente.");
      setReemplazarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo reemplazar el componente.",
      );
    }
  };

  const handleConfirmRegistrarReemplazar = async (
    equipoId: number | string,
    idHardwareActual: number | string,
    data: RegistrarReemplazarComponenteDTO,
  ) => {
    try {
      const res = await registrarReemplazarComponente(
        equipoId,
        idHardwareActual,
        data,
      );
      toast.success(
        res?.message || "Componente registrado y reemplazado exitosamente.",
      );
      setReemplazarPiezaTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "No se pudo registrar y reemplazar el componente.",
      );
    }
  };

  // --- HANDLERS SOFTWARE ---
  const handleOpenAgregarSoftware = (equipoId: number) => {
    const idStr = String(equipoId);
    const ctx = getEquipoContext(idStr);
    if (ctx.sucursalId) {
      getSoftwareOptions({
        id_sucursal: Number(ctx.sucursalId),
        solo_disponibles: true,
      });
    }
    setAgregarSoftwareTarget({ equipoId: idStr, ...ctx });
  };

  const handleConfirmAsignarSoftwareStock = async (
    equipoId: number | string,
    data: AsignarSoftwareStockDTO,
  ) => {
    try {
      const res = await asignarSoftwareStock(equipoId, data);
      toast.success(res?.message || "Software asignado exitosamente.");
      setAgregarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo asignar el software.",
      );
    }
  };

  const handleConfirmRegistrarAsignarSoftware = async (
    equipoId: number | string,
    data: RegistrarAsignarSoftwareDTO,
  ) => {
    try {
      const res = await registrarAsignarSoftware(equipoId, data);
      toast.success(
        res?.message || "Software registrado y asignado exitosamente.",
      );
      setAgregarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "No se pudo registrar y asignar el software.",
      );
    }
  };

  const handleOpenCambiarLicencia = (
    equipoId: number,
    sw: EquipoSoftwareAsignado,
  ) => {
    const idStr = String(equipoId);
    const ctx = getEquipoContext(idStr);
    if (ctx.sucursalId) {
      getSoftwareOptions({
        id_sucursal: Number(ctx.sucursalId),
        solo_disponibles: true,
      });
    }
    setReemplazarSoftwareTarget({
      equipoId: idStr,
      sucursalId: ctx.sucursalId,
      software: {
        id_software_equipos: sw.id_software_equipos,
        id_software: sw.id_software,
        nombre_software: sw.nombre_software,
        licencia_especifica: sw.licencia_asignada,
      },
    });
  };

  const handleConfirmReemplazarSoftwareStock = async (
    equipoId: number | string,
    idSoftwareEquipos: number | string,
    data: ReemplazarSoftwareStockDTO,
  ) => {
    try {
      const res = await reemplazarSoftwareStock(
        equipoId,
        idSoftwareEquipos,
        data,
      );
      toast.success(res?.message || "Licencia reemplazada exitosamente.");
      setReemplazarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo reemplazar la licencia.",
      );
    }
  };

  const handleConfirmRegistrarReemplazarSoftware = async (
    equipoId: number | string,
    idSoftwareEquipos: number | string,
    data: RegistrarReemplazarSoftwareDTO,
  ) => {
    try {
      const res = await registrarReemplazarSoftware(
        equipoId,
        idSoftwareEquipos,
        data,
      );
      toast.success(
        res?.message || "Software registrado y licencia reemplazada.",
      );
      setReemplazarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "No se pudo registrar el software y reemplazar la licencia.",
      );
    }
  };

  const handleOpenLiberarSoftware = (
    equipoId: number,
    sw: EquipoSoftwareAsignado,
  ) => {
    setLiberarSoftwareTarget({
      equipoId: String(equipoId),
      software: {
        id_software_equipos: sw.id_software_equipos,
        id_software: sw.id_software,
        nombre_software: sw.nombre_software,
        licencia_especifica: sw.licencia_asignada,
      },
    });
  };

  const handleConfirmLiberarSoftware = async (
    idSoftwareEquipos: number | string,
  ) => {
    setIsReleasingSoftware(true);
    try {
      const msg = await releaseSoftwareAssignment(idSoftwareEquipos);
      toast.success(msg || "Licencia liberada exitosamente.");
      setLiberarSoftwareTarget(null);
      syncAfterMutation();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo liberar la licencia.",
      );
    } finally {
      setIsReleasingSoftware(false);
    }
  };

  return (
    <div className="p-6 bg-slate-50/50 min-h-screen space-y-4">
      {/* 1. CABECERA */}
      <PageHeader
        category={category}
        title={
          <div className="flex items-center gap-3">
            <span>Inventario de Equipos</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#ff5722] border border-orange-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff5722]" />
              {meta.total} Equipos Registrados
            </span>
          </div>
        }
        description={description}
        actions={
          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              className="bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold h-10 px-4 rounded-xl shadow-xs cursor-pointer text-xs"
              onClick={() =>
                toast.info("Exportación CSV de inventario en desarrollo...")
              }
            >
              <Download className="mr-2 h-4 w-4 text-slate-500" />
              Exportar CSV
            </Button>

            {canCreate && (
              <Button
                onClick={handleOpenCreate}
                className="bg-[#ff5722] hover:bg-[#f4511e] text-white font-bold h-10 px-4 rounded-xl shadow-sm cursor-pointer text-xs"
              >
                <Plus className="mr-2 h-4 w-4" />
                Registrar Nuevo Equipo
              </Button>
            )}
          </div>
        }
      />

      {/* 2. MÉTRICAS SUPERIORES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="TOTAL DE EQUIPOS"
          value={String(meta.total)}
          icon={<Layers className="h-5 w-5 text-orange-600" />}
          iconContainerClassName="bg-orange-50 text-orange-600"
          footerText="Inventario registrado"
        />
        <StatCard
          title="EQUIPOS ASIGNADOS"
          value={String(asignadosCount)}
          icon={<UserCheck className="h-5 w-5 text-blue-600" />}
          iconContainerClassName="bg-blue-50 text-blue-600"
          footerText="En página actual con trabajador"
        />
        <StatCard
          title="EN ALMACÉN / STOCK DISPONIBLE"
          value={String(almacenCount)}
          icon={<Package className="h-5 w-5 text-slate-600" />}
          iconContainerClassName="bg-slate-100 text-slate-700"
          footerText="En página actual en almacén"
        />
      </div>

      {/* 3. BARRA DE FILTROS EN CASCADA */}
      <TableFiltersBar
        searchPlaceholder="Buscar por nombre, serie, marca o encargado..."
        dropdowns={[
          {
            key: "id_cliente",
            placeholder: "Cliente: Todas las Empresas",
            options: clientes,
            clearOnChange: ["id_sucursal", "id_area"],
          },
          {
            key: "id_sucursal",
            placeholder: "Sucursal: Todas",
            options: sucursales,
            clearOnChange: ["id_area"],
          },
          {
            key: "id_area",
            placeholder: "Área: Todas",
            options: areas,
          },
          {
            key: "estado",
            placeholder: "Estado: Todos",
            options: estadosOptions,
          },
          {
            key: "asignacion",
            placeholder: "Asignación: Todos",
            options: asignacionOptions,
          },
        ]}
        initialValues={queryParams}
        onFilterChange={(key, value) => {
          if (key === "id_cliente") {
            const clienteId = value && value !== "all" ? Number(value) : null;
            setSelectedEmpresaFilter(clienteId);
            setSelectedSucursalFilter(null);
          } else if (key === "id_sucursal") {
            const sucursalId = value && value !== "all" ? Number(value) : null;
            setSelectedSucursalFilter(sucursalId);
          }
          setPendingFilters((prev) => ({ ...prev, [key]: value }));
        }}
        onApplyFilters={(filters) => {
          const formattedFilters: Record<string, unknown> = {};

          Object.entries(filters).forEach(([key, val]) => {
            if (
              val !== undefined &&
              val !== null &&
              val !== "all" &&
              val !== ""
            ) {
              if (["id_cliente", "id_sucursal", "id_area"].includes(key)) {
                formattedFilters[key] = Number(val);
              } else {
                formattedFilters[key] = val;
              }
            } else {
              formattedFilters[key] = undefined;
            }
          });

          updateQuery(formattedFilters);
          toast.success("Filtros aplicados correctamente");
        }}
        onResetFilters={() => {
          setSelectedEmpresaFilter(null);
          setSelectedSucursalFilter(null);
          setPendingFilters({});
          resetQuery();
          toast.info("Filtros restablecidos");
        }}
      />

      {/* 4. TABLA DE DATOS */}
      <DataTableContainer
        data={mappedEquipos}
        columns={getEquiposColumns({
          onViewDetail: handleViewDetail,
          onToggleAssign: handleToggleAssign,
          onToggleStatus: handleToggleStatus,
        })}
        keyExtractor={(item) => item.id_equipo}
        isLoading={isLoading}
      />

      {/* 5. PAGINACIÓN */}
      <TablePaginationBar
        meta={{
          total: meta.total,
          page: meta.page,
          lastPage: meta.lastPage,
        }}
        pageSize={limit}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      {/* 6. MODAL HOJA DE VIDA DEL EQUIPO */}
      <EquipoHojaVidaModal
        key={`${selectedEquipoId ?? "none"}-${hojaVidaRefreshKey}`}
        isOpen={isHojaVidaOpen}
        onClose={() => {
          setIsHojaVidaOpen(false);
          setSelectedEquipoId(null);
        }}
        equipoId={selectedEquipoId}
        mode="full"
        onOpenMontarPieza={handleOpenMontarPieza}
        onOpenReemplazarPieza={handleOpenReemplazarPieza}
        onOpenLiberarPieza={handleOpenLiberarPieza}
        onOpenAgregarSoftware={handleOpenAgregarSoftware}
        onOpenCambiarLicencia={handleOpenCambiarLicencia}
        onOpenLiberarSoftware={handleOpenLiberarSoftware}
      />

      {/* 7. MODAL ASIGNAR EQUIPO A TRABAJADOR */}
      <AsignarEquipoModal
        isOpen={Boolean(equipoToAssign)}
        onClose={() => setEquipoToAssign(null)}
        equipo={equipoToAssign}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmAssign}
      />

      {/* 8. MODAL ALERTA LIBERAR EQUIPO */}
      <ConfirmStatusModal
        isOpen={Boolean(equipoToRelease)}
        onOpenChange={(open) => {
          if (!open) setEquipoToRelease(null);
        }}
        title={`¿Liberar el equipo ${equipoToRelease?.nombre_equipo || ""}?`}
        description="Se desvinculará al trabajador asignado actualmente y el equipo pasará a estado En Almacén."
        itemName={equipoToRelease?.nombre_equipo}
        itemSubInfo={
          equipoToRelease?.trabajador
            ? `Asignado a: ${equipoToRelease.trabajador.nombre} ${equipoToRelease.trabajador.apellido}`
            : equipoToRelease?.marca
        }
        itemBadge={equipoToRelease?.num_serie}
        isActive={true}
        isLoading={isSubmitting}
        onConfirm={handleConfirmRelease}
      />

      {/* 9. MODAL ALERTA ACTIVAR / DESACTIVAR EQUIPO */}
      <ConfirmStatusModal
        isOpen={Boolean(equipoToToggleStatus)}
        onOpenChange={(open) => {
          if (!open) setEquipoToToggleStatus(null);
        }}
        title={
          equipoToToggleStatus
            ? `¿${equipoToToggleStatus.is_active ? "Desactivar" : "Activar"} el equipo ${equipoToToggleStatus.nombre_equipo}?`
            : undefined
        }
        description={
          equipoToToggleStatus?.is_active
            ? "Al desactivar el equipo (baja lógica), pasará a estado Retirado y se desvinculará al trabajador si tenía uno asignado."
            : "Al reactivar el equipo, pasará a estado En Almacén y quedará disponible para nuevas asignaciones."
        }
        itemName={equipoToToggleStatus?.nombre_equipo}
        itemSubInfo={
          equipoToToggleStatus
            ? `${equipoToToggleStatus.marca} · ${equipoToToggleStatus.tipo}`
            : undefined
        }
        itemBadge={equipoToToggleStatus?.num_serie}
        isActive={Boolean(equipoToToggleStatus?.is_active)}
        isLoading={isSubmitting}
        onConfirm={handleConfirmToggleStatus}
      />

      {/* 10. MODAL REGISTRAR EQUIPO */}
      {canCreate && (
        <RegistrarEquipoModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          isSubmitting={isSubmitting}
          onConfirm={handleConfirmCreate}
        />
      )}

      {/* 11. MODAL MONTAR / AGREGAR PIEZA DE HARDWARE */}
      <MontarPiezaModal
        isOpen={Boolean(montarPiezaTarget)}
        onClose={() => setMontarPiezaTarget(null)}
        equipoId={montarPiezaTarget?.equipoId ?? null}
        equipoNombre={montarPiezaTarget?.equipoNombre}
        isSubmitting={isSubmitting}
        onMontarStock={handleConfirmMontarStock}
        onRegistrarInstalar={handleConfirmRegistrarInstalar}
      />

      {/* 12. MODAL REEMPLAZAR PIEZA DE HARDWARE */}
      <ReemplazarPiezaModal
        isOpen={Boolean(reemplazarPiezaTarget)}
        onClose={() => setReemplazarPiezaTarget(null)}
        equipoId={reemplazarPiezaTarget?.equipoId ?? null}
        componenteActual={reemplazarPiezaTarget?.componente ?? null}
        isSubmitting={isSubmitting}
        onReemplazarStock={handleConfirmReemplazarStock}
        onRegistrarReemplazar={handleConfirmRegistrarReemplazar}
      />

      {/* 12.1 MODAL LIBERAR PIEZA DE HARDWARE */}
      <LiberarPiezaModal
        isOpen={Boolean(liberarPiezaTarget)}
        onClose={() => setLiberarPiezaTarget(null)}
        componente={liberarPiezaTarget}
        isSubmitting={isLiberatingPieza}
        onConfirm={handleConfirmLiberarPieza}
      />

      {/* 13. MODAL AGREGAR SOFTWARE / LICENCIA */}
      <AgregarSoftwareModal
        isOpen={Boolean(agregarSoftwareTarget)}
        onClose={() => setAgregarSoftwareTarget(null)}
        equipoId={agregarSoftwareTarget?.equipoId ?? null}
        sucursalId={agregarSoftwareTarget?.sucursalId}
        equipoNombre={agregarSoftwareTarget?.equipoNombre}
        isSubmitting={isSubmitting}
        onAsignarStock={handleConfirmAsignarSoftwareStock}
        onRegistrarAsignar={handleConfirmRegistrarAsignarSoftware}
      />

      {/* 14. MODAL REEMPLAZAR SOFTWARE / LICENCIA */}
      <ReemplazarSoftwareModal
        isOpen={Boolean(reemplazarSoftwareTarget)}
        onClose={() => setReemplazarSoftwareTarget(null)}
        equipoId={reemplazarSoftwareTarget?.equipoId ?? null}
        sucursalId={reemplazarSoftwareTarget?.sucursalId}
        softwareActual={reemplazarSoftwareTarget?.software ?? null}
        isSubmitting={isSubmitting}
        onReemplazarStock={handleConfirmReemplazarSoftwareStock}
        onRegistrarReemplazar={handleConfirmRegistrarReemplazarSoftware}
      />

      {/* 15. MODAL CONFIRMAR LIBERAR SOFTWARE */}
      <LiberarSoftwareModal
        isOpen={Boolean(liberarSoftwareTarget)}
        onClose={() => setLiberarSoftwareTarget(null)}
        software={liberarSoftwareTarget?.software ?? null}
        isSubmitting={isReleasingSoftware}
        onConfirm={handleConfirmLiberarSoftware}
      />
    </div>
  );
}
