import { useEffect, useState } from "react";
import { CheckCircle2, Laptop, Wrench } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { TableFiltersBar } from "@/components/table/TableFiltersBar";
import { DataTableContainer } from "@/components/table/DataTableContainer";
import { TablePaginationBar } from "@/components/table/TablePaginationBar";
import { EquipoHojaVidaModal } from "@/components/equipos/EquipoHojaVidaModal";
import { getEquiposColumns } from "@/modules/administrador/components/equipos/EquiposColumns";
import { mapEquipoToTableItem } from "@/shared/utils/equipo-table-mapper";
import { useTrabajadorEquipos } from "@/hooks/equipo/useTrabajadorEquipos";
import { EquipoTrabajadorCard } from "../components/equipos/EquipoTrabajadorCard";
import { useAuth } from "@/context/useAuth";
import type { EquipoTableItem } from "@/types/equipo/equipo.type";

const estadosOptions = [
  { label: "Activo", value: "Activo" },
  { label: "En Almacén", value: "En_Almacen" },
  { label: "En Mantenimiento", value: "En_Mantenimiento" },
  { label: "Retirado", value: "Retirado" },
];

/**
 * Equipos del rol CLIENTE_TRABAJADOR.
 *
 * Solo expone los equipos asignados al trabajador autenticado y abre la hoja
 * de vida en modo lectura: no hay creación, asignación, liberación, cambio de
 * estado ni mutaciones de hardware/software.
 */
export default function EquipoPage() {
  const { user } = useAuth();

  // `id_trabajador` viene del login/JWT; si no está, `user.id` es el id del
  // usuario autenticado que usa la FK `equipos.id_trabajador`.
  const idTrabajador = user?.id_trabajador ?? user?.id ?? null;

  const {
    equipos,
    items,
    meta,
    limit,
    isLoading,
    error,
    queryParams,
    updateQuery,
    setPage,
    setLimit,
    resetQuery,
  } = useTrabajadorEquipos({
    idTrabajador,
    idCliente: user?.id_cliente ?? user?.id_empresa ?? null,
    idSucursal: user?.id_sucursal ?? null,
    idArea: user?.id_area ?? null,
  });

  const [selectedEquipoId, setSelectedEquipoId] = useState<string | null>(
    null,
  );
  const [isHojaVidaOpen, setIsHojaVidaOpen] = useState(false);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const handleViewDetail = (item: EquipoTableItem) => {
    setSelectedEquipoId(item.id_equipo);
    setIsHojaVidaOpen(true);
  };

  const total = equipos.length;
  const activos = equipos.filter((equipo) => equipo.estado === "Activo").length;
  const enMantenimiento = equipos.filter(
    (equipo) => equipo.estado === "En_Mantenimiento",
  ).length;

  const emptyMessage = idTrabajador
    ? "No tienes equipos asignados."
    : "No se pudo identificar tu usuario de trabajador. Vuelve a iniciar sesión.";

  return (
    <div className="p-3 sm:p-6 bg-slate-50/50 min-h-[calc(100dvh-4rem)] space-y-4 min-w-0">
      <PageHeader
        category="PORTAL DEL TRABAJADOR > MIS EQUIPOS"
        title={
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span>Mis Equipos</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-orange-50 text-[#ff5722] border border-orange-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff5722]" />
              {meta.total} Equipos Asignados
            </span>
          </div>
        }
        description="Consulta los equipos que tienes asignados y revisa su hoja de vida, componentes y software instalado."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="MIS EQUIPOS"
          value={String(total)}
          icon={<Laptop className="h-5 w-5 text-orange-600" />}
          iconContainerClassName="bg-orange-50 text-orange-600"
          footerText="Equipos bajo tu custodia"
        />
        <StatCard
          title="ACTIVOS"
          value={String(activos)}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconContainerClassName="bg-emerald-50 text-emerald-600"
          footerText="Operativos actualmente"
        />
        <StatCard
          title="EN MANTENIMIENTO"
          value={String(enMantenimiento)}
          icon={<Wrench className="h-5 w-5 text-amber-600" />}
          iconContainerClassName="bg-amber-50 text-amber-600"
          footerText="Fuera de operación"
        />
      </div>

      <TableFiltersBar
        searchPlaceholder="Buscar por nombre, serie o marca del equipo..."
        dropdowns={[
          {
            key: "estado",
            placeholder: "Estado: Todos",
            options: estadosOptions,
          },
        ]}
        initialValues={queryParams}
        onApplyFilters={(filters) => {
          updateQuery({
            search:
              typeof filters.search === "string" ? filters.search : undefined,
            estado:
              filters.estado && filters.estado !== "all"
                ? String(filters.estado)
                : undefined,
          });
        }}
        onResetFilters={() => resetQuery()}
      />

      <DataTableContainer
        data={items.map(mapEquipoToTableItem)}
        columns={getEquiposColumns({ onViewDetail: handleViewDetail })}
        keyExtractor={(item) => item.id_equipo}
        isLoading={isLoading}
        emptyMessage={emptyMessage}
        renderMobileItem={(item) => (
          <EquipoTrabajadorCard item={item} onViewDetail={handleViewDetail} />
        )}
      />

      <TablePaginationBar
        meta={meta}
        pageSize={limit}
        onPageChange={setPage}
        onPageSizeChange={setLimit}
      />

      <EquipoHojaVidaModal
        isOpen={isHojaVidaOpen}
        onClose={() => {
          setIsHojaVidaOpen(false);
          setSelectedEquipoId(null);
        }}
        equipoId={selectedEquipoId}
        mode="readOnly"
      />
    </div>
  );
}
