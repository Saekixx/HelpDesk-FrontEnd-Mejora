import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { TableFiltersBar } from "@/components/table/TableFiltersBar";
import {
  CronogramaCalendarStrip,
} from "@/components/cronograma/CronogramaCalendarStrip";
import type { CalendarViewMode } from "@/components/cronograma/CronogramaCalendarStrip";
import { VisitasTimeline } from "@/components/cronograma/VisitasTimeline";
import { TablePaginationBar } from "@/components/table/TablePaginationBar";
import {
  VisitaDetailModal,
} from "@/components/cronograma/VisitaDetailModal";
import type { CitaAccion } from "@/components/cronograma/VisitaDetailModal";
import { CitaEnCaminoModal } from "@/components/cronograma/CitaEnCaminoModal";
import { CitaReprogramarModal } from "@/components/cronograma/CitaReprogramarModal";
import { CitaCompletarModal } from "@/components/cronograma/CitaCompletarModal";
import { CitaCancelarModal } from "@/components/cronograma/CitaCancelarModal";
import { EquipoHojaVidaManager } from "@/components/equipos/EquipoHojaVidaManager";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import {
  useCitasSoporte,
  useCitaSoporteDetail,
} from "@/hooks/citas/useCitasSoporte";
import { useCitaMutations } from "@/hooks/citas/useCitaMutations";
import type {
  CancelarCitaRequest,
  CitaSoporteDetail,
  CompletarCitaRequest,
  EnCaminoCitaRequest,
  GetCitasSoporteParams,
  ReprogramarCitaRequest,
} from "@/types/cita/cita-soporte.type";
import type { FilterDropdownConfig } from "@/types/table";
import { toast } from "sonner";

const toYYYYMMDD = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const ESTADO_OPTIONS = [
  { label: "Pendiente", value: "Pendiente" },
  { label: "En Camino", value: "En_Camino" },
  { label: "Completada", value: "Completada" },
  { label: "Cancelada", value: "Cancelada" },
  { label: "Reprogramada", value: "Reprogramada" },
];

export interface CronogramaManagerProps {
  /** Alcance del usuario autenticado (cliente/sucursal/técnico) cuando aplica. */
  scope?: {
    id_cliente?: number;
    id_sucursal?: number;
    /** ID del usuario de soporte técnico (remoto) dueño de las citas. */
    soporte_tecnico?: number;
    /** ID del técnico de soporte in-situ asignado a las citas. */
    soporte_insitu?: number;
    /** ID del usuario trabajador (cliente) solicitante de las citas. */
    cliente_trabajador?: number;
  };
  /**
   * Modo solo lectura: permite listar y ver el detalle de las citas, pero
   * oculta por completo las transiciones de estado (En camino, Reprogramar,
   * Completar, Cancelar). Se usa en `SOPORTE_REMOTO`.
   */
  readOnly?: boolean;
  /**
   * Habilita la Hoja de Vida del Equipo desde el detalle de la cita
   * (Administrador y Soporte In-Situ). Requiere `readOnly = false`.
   */
  allowHojaVida?: boolean;
  category?: string;
  description?: string;
}

export function CronogramaManager({
  scope,
  readOnly = false,
  allowHojaVida = false,
  category = "IT OPERATIONS & DISPATCH",
  description = "Planificación de mantenimientos preventivos, instalaciones en sitio y visitas de soporte técnico.",
}: CronogramaManagerProps) {
  const { clientes, sucursales, setSelectedClienteId } = useCatalogOptions();

  const scopedClienteId = scope?.id_cliente;
  const scopedSucursalId = scope?.id_sucursal;
  const scopedSoporteTecnicoId = scope?.soporte_tecnico;
  const scopedSoporteInsituId = scope?.soporte_insitu;
  const scopedClienteTrabajadorId = scope?.cliente_trabajador;

  const [selectedEmpresaFilter, setSelectedEmpresaFilter] = useState<
    number | null
  >(scopedClienteId ?? null);

  useEffect(() => {
    setSelectedClienteId(selectedEmpresaFilter);
  }, [selectedEmpresaFilter, setSelectedClienteId]);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("Semana");

  const initialParams = useMemo<GetCitasSoporteParams>(() => {
    // IMPORTANTE: esta carga inicial NO incluye `fecha_programada`.
    // El cronograma entra mostrando todas las citas; el día solo se envía
    // cuando el usuario selecciona explícitamente una fecha.
    const params: GetCitasSoporteParams = { page: 1, limit: 10 };
    if (scopedClienteId) params.id_cliente = scopedClienteId;
    if (scopedSucursalId) params.id_sucursal = scopedSucursalId;
    if (scopedSoporteTecnicoId) params.soporte_tecnico = scopedSoporteTecnicoId;
    if (scopedSoporteInsituId) params.soporte_insitu = scopedSoporteInsituId;
    if (scopedClienteTrabajadorId)
      params.cliente_trabajador = scopedClienteTrabajadorId;
    return params;
  }, [
    scopedClienteId,
    scopedSucursalId,
    scopedSoporteTecnicoId,
    scopedSoporteInsituId,
    scopedClienteTrabajadorId,
  ]);

  const { citas, pagination, isLoading, updateParams, refetch } =
    useCitasSoporte(initialParams);

  const { marcarEnCamino, reprogramar, completar, cancelar, isSubmitting } =
    useCitaMutations(refetch);

  const handleSelectDate = useCallback(
    (date: Date) => {
      const fecha = toYYYYMMDD(date);
      setSelectedDate(date);

      // Volver a pulsar el día ya filtrado quita el filtro de fecha.
      if (dateFilter === fecha) {
        setDateFilter(null);
        updateParams({ fecha_programada: undefined, page: 1 });
        return;
      }

      setDateFilter(fecha);
      updateParams({ fecha_programada: fecha, page: 1 });
    },
    [dateFilter, updateParams],
  );

  const handleViewModeChange = useCallback(
    (mode: CalendarViewMode) => {
      setViewMode(mode);
      if (mode === "Agenda" && dateFilter) {
        setDateFilter(null);
        updateParams({ fecha_programada: undefined, page: 1 });
      }
    },
    [dateFilter, updateParams],
  );

  const handleClearDateFilter = useCallback(() => {
    setDateFilter(null);
    // Agenda representa "sin restringir a un solo día" en el calendario.
    setViewMode("Agenda");
    updateParams({ fecha_programada: undefined, page: 1 });
  }, [updateParams]);

  const [selectedCitaId, setSelectedCitaId] = useState<number | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [action, setAction] = useState<CitaAccion | null>(null);
  const [actionCita, setActionCita] = useState<CitaSoporteDetail | null>(null);

  const { cita: citaDetail, isLoading: isLoadingDetail, refetch: refetchDetail } =
    useCitaSoporteDetail(isDetailModalOpen ? selectedCitaId : null);

  const handleOpenDetail = useCallback((idCita: number) => {
    setSelectedCitaId(idCita);
    setIsDetailModalOpen(true);
  }, []);

  const handleModalOpenChange = useCallback((open: boolean) => {
    setIsDetailModalOpen(open);
    if (!open) setSelectedCitaId(null);
  }, []);

  const handleAction = useCallback(
    (nextAction: CitaAccion, cita: CitaSoporteDetail) => {
      setActionCita(cita);
      setAction(nextAction);
      setIsDetailModalOpen(false);
    },
    [],
  );

  const handleCloseAction = useCallback(() => {
    setAction(null);
    setActionCita(null);
  }, []);

  // --- HOJA DE VIDA DEL EQUIPO ASOCIADO A LA CITA ---
  const [hojaVidaEquipo, setHojaVidaEquipo] = useState<{
    id: number;
    nombre?: string;
    sucursalId?: number | null;
    areaId?: number | null;
  } | null>(null);

  const handleOpenHojaVida = useCallback((cita: CitaSoporteDetail) => {
    if (!cita.equipo) return;
    setHojaVidaEquipo({
      id: cita.equipo.id_equipo,
      nombre: `Equipo #${cita.equipo.id_equipo}`,
      sucursalId: cita.sucursal?.id_sucursal ?? null,
      areaId: cita.area?.id_area ?? null,
    });
  }, []);

  const handleCloseHojaVida = useCallback(() => {
    setHojaVidaEquipo(null);
  }, []);

  const handleEnCaminoSubmit = async (payload: EnCaminoCitaRequest) => {
    if (!actionCita) return;
    try {
      await marcarEnCamino(actionCita.id_cita, payload);
      handleCloseAction();
    } catch {
      // El hook de mutaciones ya notifica el error.
    }
  };

  const handleReprogramarSubmit = async (payload: ReprogramarCitaRequest) => {
    if (!actionCita) return;
    try {
      await reprogramar(actionCita.id_cita, payload);
      handleCloseAction();
    } catch {
      // El hook de mutaciones ya notifica el error.
    }
  };

  const handleCompletarSubmit = async (payload: CompletarCitaRequest) => {
    if (!actionCita) return;
    try {
      await completar(actionCita.id_cita, payload);
      handleCloseAction();
    } catch {
      // El hook de mutaciones ya notifica el error.
    }
  };

  const handleCancelarSubmit = async (payload: CancelarCitaRequest) => {
    if (!actionCita) return;
    try {
      await cancelar(actionCita.id_cita, payload);
      handleCloseAction();
    } catch {
      // El hook de mutaciones ya notifica el error.
    }
  };

  const dropdowns = useMemo<FilterDropdownConfig[]>(() => {
    const list: FilterDropdownConfig[] = [];

    if (!scopedClienteId) {
      list.push({
        key: "id_cliente",
        placeholder: "Todas las Empresas",
        options: clientes,
        clearOnChange: ["id_sucursal"],
      });
    }

    if (!scopedSucursalId) {
      list.push({
        key: "id_sucursal",
        placeholder: "Todas las Sedes",
        options: sucursales,
      });
    }

    list.push({
      key: "estado",
      placeholder: "Todos los Estados",
      options: ESTADO_OPTIONS,
    });

    return list;
  }, [clientes, sucursales, scopedClienteId, scopedSucursalId]);

  const handleFilterChange = useCallback((key: string, value: unknown) => {
    if (key !== "id_cliente") return;
    const clienteId = value && value !== "all" ? Number(value) : null;
    setSelectedEmpresaFilter((prev) => (prev === clienteId ? prev : clienteId));
  }, []);

  const handleApplyFilters = useCallback(
    (filters: Record<string, string | number | boolean | undefined>) => {
      const clienteValor = scopedClienteId ?? filters.id_cliente;
      const sucursalValor = scopedSucursalId ?? filters.id_sucursal;

      updateParams({
        search: filters.search ? String(filters.search) : undefined,
        id_cliente:
          clienteValor && clienteValor !== "all"
            ? Number(clienteValor)
            : undefined,
        id_sucursal:
          sucursalValor && sucursalValor !== "all"
            ? Number(sucursalValor)
            : undefined,
        estado:
          filters.estado && filters.estado !== "all"
            ? String(filters.estado)
            : undefined,
        soporte_tecnico: scopedSoporteTecnicoId,
        soporte_insitu: scopedSoporteInsituId,
        cliente_trabajador: scopedClienteTrabajadorId,
        fecha_programada: dateFilter ?? undefined,
        page: 1,
      });
      toast.success("Filtros aplicados al cronograma");
    },
    [
      updateParams,
      dateFilter,
      scopedClienteId,
      scopedSucursalId,
      scopedSoporteTecnicoId,
      scopedSoporteInsituId,
      scopedClienteTrabajadorId,
    ],
  );

  const handleResetFilters = useCallback(() => {
    setSelectedEmpresaFilter(scopedClienteId ?? null);
    setDateFilter(null);
    updateParams({
      search: undefined,
      id_cliente: scopedClienteId,
      id_sucursal: scopedSucursalId,
      estado: undefined,
      soporte_tecnico: scopedSoporteTecnicoId,
      soporte_insitu: scopedSoporteInsituId,
      cliente_trabajador: scopedClienteTrabajadorId,
      fecha_programada: undefined,
      page: 1,
    });
    toast.info("Filtros restablecidos");
  }, [
    updateParams,
    scopedClienteId,
    scopedSucursalId,
    scopedSoporteTecnicoId,
    scopedSoporteInsituId,
    scopedClienteTrabajadorId,
  ]);

  return (
    <div className="p-3 sm:p-6 bg-slate-50/50 min-h-[calc(100dvh-4rem)] space-y-4 min-w-0">
      <PageHeader
        category={category}
        title="Cronograma de Citas & Visitas Técnicas"
        description={description}
      />

      <TableFiltersBar
        searchPlaceholder="Buscar por técnico, cliente o ID de cita..."
        dropdowns={dropdowns}
        onFilterChange={handleFilterChange}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
      />

      <CronogramaCalendarStrip
        selectedDate={selectedDate}
        onSelectDate={handleSelectDate}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        dateFilterActive={Boolean(dateFilter)}
        onClearDateFilter={handleClearDateFilter}
      />

      <VisitasTimeline
        citas={citas}
        selectedDate={selectedDate}
        isLoading={isLoading}
        onViewDetail={handleOpenDetail}
        dateFilterActive={Boolean(dateFilter)}
        activeDate={dateFilter}
        total={pagination.total}
        onClearDateFilter={handleClearDateFilter}
      />

      <TablePaginationBar
        meta={{
          total: pagination.total,
          page: pagination.page,
          lastPage: pagination.totalPages,
        }}
        pageSize={pagination.limit}
        onPageChange={(page) => updateParams({ page })}
        onPageSizeChange={(limit) => updateParams({ limit, page: 1 })}
      />

      <VisitaDetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={handleModalOpenChange}
        cita={citaDetail}
        isLoading={isLoadingDetail}
        readOnly={readOnly}
        onAction={readOnly ? undefined : handleAction}
        onOpenHojaVida={
          allowHojaVida && !readOnly ? handleOpenHojaVida : undefined
        }
      />

      {!readOnly && action === "en-camino" && (
        <CitaEnCaminoModal
          isOpen
          onClose={handleCloseAction}
          onSubmit={handleEnCaminoSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {!readOnly && action === "reprogramar" && (
        <CitaReprogramarModal
          isOpen
          cita={actionCita}
          onClose={handleCloseAction}
          onSubmit={handleReprogramarSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {!readOnly && action === "completar" && (
        <CitaCompletarModal
          isOpen
          cita={actionCita}
          onClose={handleCloseAction}
          onSubmit={handleCompletarSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {!readOnly && action === "cancelar" && (
        <CitaCancelarModal
          isOpen
          onClose={handleCloseAction}
          onSubmit={handleCancelarSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {allowHojaVida && !readOnly && (
        <EquipoHojaVidaManager
          isOpen={Boolean(hojaVidaEquipo)}
          onClose={handleCloseHojaVida}
          equipoId={hojaVidaEquipo?.id ?? null}
          equipoNombre={hojaVidaEquipo?.nombre}
          sucursalId={hojaVidaEquipo?.sucursalId ?? null}
          areaId={hojaVidaEquipo?.areaId ?? null}
          onUpdated={refetchDetail}
        />
      )}
    </div>
  );
}
