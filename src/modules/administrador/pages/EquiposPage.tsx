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
import { EquipoBackendItem } from "@/types/equipo/equipo.type";
import {
  AssignEquipoDTO,
  CreateEquipoDTO,
} from "@/types/equipo/equipo.requets.type";
import {
  getEquiposColumns,
  EquipoItem,
} from "@/modules/administrador/components/equipos/EquiposColumns";
import { EquipoHojaVidaModal } from "@/components/equipos/EquipoHojaVidaModal";
import { AsignarEquipoModal } from "@/components/equipos/AsignarEquipoModal";
import { ConfirmStatusModal } from "@/components/ConfirmStatusModal";
import { RegistrarEquipoModal } from "@/components/equipos/RegistrarEquipoModal";

function EquiposPage() {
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
  } = useEquipos();

  const {
    crearEquipo,
    asignarEquipo,
    liberarEquipo,
    toggleEquipoEstado,
    isSubmitting,
  } = useEquipoMutations();

  // Estado del modal Registrar Equipo
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Estado del modal de Hoja de Vida
  const [isHojaVidaOpen, setIsHojaVidaOpen] = useState(false);
  const [selectedEquipoId, setSelectedEquipoId] = useState<string | null>(null);

  // Estados para Asignar, Liberar y Activar/Desactivar Equipo
  const [equipoToAssign, setEquipoToAssign] =
    useState<EquipoBackendItem | null>(null);
  const [equipoToRelease, setEquipoToRelease] =
    useState<EquipoBackendItem | null>(null);
  const [equipoToToggleStatus, setEquipoToToggleStatus] =
    useState<EquipoBackendItem | null>(null);

  // Catálogos globales en cascada (Clientes -> Sucursales -> Áreas)
  const {
    clientes,
    sucursales,
    areas,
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

  const [, setPendingFilters] = useState<Record<string, any>>({});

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

  const mappedEquipos: EquipoItem[] = useMemo(() => {
    return equiposList.map((eq: EquipoBackendItem) => {
      const isAssigned = Boolean(eq.trabajador || eq.id_trabajador);
      const nombreTrabajador = eq.trabajador
        ? `${eq.trabajador.nombre} ${eq.trabajador.apellido}`.trim()
        : "Sin Asignar";

      const ubicacionParts = [
        eq.area?.nombre_area,
        eq.sucursal?.nombre_sucursal,
        eq.cliente?.nombre_principal,
      ].filter(Boolean);

      return {
        id_equipo: String(eq.id_equipo),
        tag: eq.nombre_equipo || `EQ-${eq.id_equipo}`,
        modelo_equipo: eq.marca
          ? `${eq.marca}${eq.tipo ? ` (${eq.tipo})` : ""}`
          : eq.tipo || "N/A",
        asignado_a: nombreTrabajador,
        detalles_asignacion:
          ubicacionParts.length > 0
            ? ubicacionParts.join(" · ")
            : "Sin ubicación",
        is_assigned: isAssigned,
        estado: (eq.estado || "Activo") as EquipoItem["estado"],
      };
    });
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

  const handleViewDetail = (item: EquipoItem) => {
    setSelectedEquipoId(item.id_equipo);
    setIsHojaVidaOpen(true);
  };

  const handleToggleAssign = (item: EquipoItem) => {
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
      refetch?.();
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
      refetch?.();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "No se pudo liberar el equipo.",
      );
    }
  };

  const handleToggleStatus = (item: EquipoItem) => {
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
      refetch?.();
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

  return (
    <div className="p-6 bg-slate-50/50 min-h-screen space-y-4">
      {/* 1. CABECERA */}
      <PageHeader
        category="GESTIÓN DE INFRAESTRUCTURA & IT · Asset Manager v2.4"
        title={
          <div className="flex items-center gap-3">
            <span>Inventario de Equipos</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#ff5722] border border-orange-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff5722]" />
              {meta.total} Equipos Registrados
            </span>
          </div>
        }
        description="Gestión y seguimiento de equipos de cómputo, componentes instalados y asignaciones a trabajadores."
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

            <Button
              onClick={handleOpenCreate}
              className="bg-[#ff5722] hover:bg-[#f4511e] text-white font-bold h-10 px-4 rounded-xl shadow-sm cursor-pointer text-xs"
            >
              <Plus className="mr-2 h-4 w-4" />
              Registrar Nuevo Equipo
            </Button>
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
          },
          {
            key: "id_sucursal",
            placeholder: "Sucursal: Todas",
            options: sucursales,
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
          const formattedFilters: Record<string, any> = {};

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
        isOpen={isHojaVidaOpen}
        onClose={() => {
          setIsHojaVidaOpen(false);
          setSelectedEquipoId(null);
        }}
        equipoId={selectedEquipoId}
        mode="full"
        onOpenMontarPieza={(id) =>
          toast.info(`Montar/Agregar pieza en equipo #${id}`)
        }
        onOpenReemplazarPieza={(id, comp) =>
          toast.info(
            `Reemplazar ${comp.marca_modelo} (ID #${comp.id_hardware}) en equipo #${id}`,
          )
        }
        onOpenAgregarSoftware={(id) =>
          toast.info(`Agregar software en equipo #${id}`)
        }
        onOpenCambiarLicencia={(id, sw) =>
          toast.info(
            `Cambiar licencia de ${sw.nombre_software} en equipo #${id}`,
          )
        }
        onOpenLiberarSoftware={(id, sw) =>
          toast.info(`Liberar ${sw.nombre_software} del equipo #${id}`)
        }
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
      <RegistrarEquipoModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmCreate}
      />
    </div>
  );
}

export default EquiposPage;
