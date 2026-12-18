import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Clock, LifeBuoy, MapPin, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateTicketModal } from "@/components/ticket/CreateTicketModal";
import { useAuth } from "@/context/useAuth";
import { ROLE_BASE_PATH } from "@/types/roles";
import { AvisosImportantesCard } from "../components/dashboard/AvisosImportantesCard";
import { MisTicketsRecientesCard } from "../components/dashboard/MisTicketsRecientesCard";
import { SeccionError } from "../components/dashboard/SeccionEstado";
import { TuTecnicoAsignadoCard } from "../components/dashboard/TuTecnicoAsignadoCard";
import { VolumenMisTicketsCard } from "../components/dashboard/VolumenMisTicketsCard";
import {
  useClienteAvisos,
  useClienteTecnicoAsignado,
  useClienteTicketsRecientes,
  useClienteTrabajadorKpis,
  useClienteVolumenTickets,
} from "../hooks";
import type { TicketRecienteItem } from "../types/dashboard/trabajadorDashboard.types";
import {
  construirContextoPerfilTrabajador,
  esIdTicketValido,
  obtenerNombreSaludoTrabajador,
} from "../utils/trabajadorDashboard.helpers";

const PREFIX = ROLE_BASE_PATH.CLIENTE_TRABAJADOR;
const RUTA_TICKETS = `${PREFIX}/tickets`;

// Parámetros de las consultas del dashboard (el servicio los acota a los rangos del backend)
const LIMITE_TICKETS_RECIENTES = 10;
const DIAS_VOLUMEN = 7;

// Valor mostrado en un KPI cuando no hay dato disponible (error en la primera carga)
const KPI_SIN_DATO = "—";

const DESCRIPCION_BASE =
  "Seguimiento en tiempo real de tus tickets, tu equipo y tu técnico asignado.";

// Lista estable (misma referencia en cada render) mientras los tickets recientes no cargan
const SIN_TICKETS_RECIENTES: readonly TicketRecienteItem[] = [];

// Cerrados desde el lunes de la semana en curso (es un conteo, no una variación)
const formatearCerradosSemana = (cantidad: number): string =>
  `${cantidad} esta semana`;

const obtenerClaseCerradosSemana = (cantidad: number): string =>
  cantidad > 0 ? "font-bold text-emerald-600" : "font-bold text-slate-500";

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Cada sección carga y se refresca de forma independiente (un endpoint por hook)
  const kpisState = useClienteTrabajadorKpis();
  const ticketsState = useClienteTicketsRecientes(LIMITE_TICKETS_RECIENTES);
  const tecnicoState = useClienteTecnicoAsignado(
    ticketsState.data ?? SIN_TICKETS_RECIENTES,
  );
  const volumenState = useClienteVolumenTickets(DIAS_VOLUMEN);
  const avisosState = useClienteAvisos();

  // Skeleton solo en la carga inicial; los refetch conservan los datos visibles sin parpadeo
  const kpisCargando = kpisState.loading && !kpisState.data;
  const ticketsCargando = ticketsState.loading && !ticketsState.data;
  const tecnicoCargando = tecnicoState.loading && !tecnicoState.data;
  const volumenCargando = volumenState.loading && !volumenState.data;
  const avisosCargando = avisosState.loading && !avisosState.data;

  const kpis = kpisState.data?.kpis;
  const perfil = kpisState.data?.perfil ?? null;

  const nombreSaludo = obtenerNombreSaludoTrabajador(perfil);
  const contextoPerfil = construirContextoPerfilTrabajador(perfil);

  const valorKpi = (valor: number | undefined): ReactNode =>
    kpisCargando ? (
      <Skeleton className="inline-block h-8 w-14 align-middle" />
    ) : (
      (valor ?? KPI_SIN_DATO)
    );

  const irATickets = () => navigate(RUTA_TICKETS);

  // El detalle del ticket incluye el chat con el soporte, por eso todas las acciones apuntan a él.
  // Un id no resuelto nunca es un destino válido (las tarjetas ya deshabilitan esas acciones).
  const irADetalleDeTicket = (idTicket: number) => {
    if (!esIdTicketValido(idTicket)) return;
    navigate(`${RUTA_TICKETS}/${idTicket}`);
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 min-w-0">
      {/* 1. CABECERA DE LA PÁGINA */}
      <PageHeader
        category="Mi espacio de soporte"
        title={nombreSaludo ? `Hola, ${nombreSaludo}` : "Hola"}
        description={
          contextoPerfil
            ? `${DESCRIPCION_BASE} ${contextoPerfil}`
            : DESCRIPCION_BASE
        }
        actions={
          <>
            <Button
              variant="outline"
              onClick={irATickets}
              className="w-full sm:w-auto min-h-11 sm:h-8 justify-center font-semibold cursor-pointer"
            >
              Ver todos mis tickets →
            </Button>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="w-full sm:w-auto min-h-11 sm:h-8 justify-center bg-[#ff5722] hover:bg-[#f4511e] text-white font-bold rounded-xl shadow-sm cursor-pointer"
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Ticket
            </Button>
          </>
        }
      />

      {/* 2. FILA SUPERIOR: 4 TARJETAS DE MÉTRICAS (StatCards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpisState.error && !kpisCargando && (
          <SeccionError
            mensaje={kpisState.error}
            onReintentar={kpisState.refetch}
            className="col-span-full"
          />
        )}
        <StatCard
          title="Pendientes de asignación"
          value={valorKpi(kpis?.pendientes_asignacion)}
          icon={<Clock className="h-5 w-5 text-amber-600" />}
          iconContainerClassName="bg-amber-50 text-amber-600"
          trend="Esperando técnico"
          trendClassName="font-bold text-amber-700"
          footerText="Tickets Pendiente"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
              En espera
            </span>
          }
        />
        <StatCard
          title="En atención"
          value={valorKpi(kpis?.en_atencion)}
          icon={<LifeBuoy className="h-5 w-5 text-blue-600" />}
          iconContainerClassName="bg-blue-50 text-blue-600"
          trend="activos"
          trendClassName="font-bold text-blue-600"
          footerText="Asignado / En Progreso / Reabierto / En Espera Repuesto"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              Activo
            </span>
          }
        />
        <StatCard
          title="Visita técnica"
          value={valorKpi(kpis?.visita_o_espera)}
          icon={<MapPin className="h-5 w-5 text-purple-600" />}
          iconContainerClassName="bg-purple-50 text-purple-600"
          footerText="Derivado InSitu"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
              Programado
            </span>
          }
        />
        <StatCard
          title="Cerrados"
          value={valorKpi(kpis?.cerrados)}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconContainerClassName="bg-emerald-50 text-emerald-600"
          trend={
            kpis
              ? formatearCerradosSemana(kpis.cerrados_semana_delta)
              : undefined
          }
          trendClassName={
            kpis
              ? obtenerClaseCerradosSemana(kpis.cerrados_semana_delta)
              : undefined
          }
          footerText="Total de tickets cerrados"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              Resuelto
            </span>
          }
        />
      </div>

      {/* 3. SECCIÓN PRINCIPAL: DISTRIBUCIÓN ASIMÉTRICA 8/4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA IZQUIERDA: tickets recientes y volumen */}
        <div className="lg:col-span-8 space-y-6">
          <MisTicketsRecientesCard
            tickets={ticketsState.data ?? []}
            loading={ticketsCargando}
            error={ticketsState.error}
            onReintentar={ticketsState.refetch}
            totalTickets={volumenState.data?.registrados_mes}
            onSelectTicket={(ticket) => irADetalleDeTicket(ticket.id_ticket)}
          />
          <VolumenMisTicketsCard
            volumen={volumenState.data}
            loading={volumenCargando}
            error={volumenState.error}
            onReintentar={volumenState.refetch}
          />
        </div>

        {/* COLUMNA DERECHA: técnico asignado y avisos */}
        <div className="lg:col-span-4 space-y-6">
          <TuTecnicoAsignadoCard
            data={tecnicoState.data}
            loading={tecnicoCargando}
            error={tecnicoState.error}
            onReintentar={tecnicoState.refetch}
            onAbrirChat={irADetalleDeTicket}
            onVerDetalle={irADetalleDeTicket}
          />
          <AvisosImportantesCard
            avisos={avisosState.data ?? []}
            loading={avisosCargando}
            error={avisosState.error}
            onReintentar={avisosState.refetch}
            onSelectAviso={irADetalleDeTicket}
          />
        </div>
      </div>

      {/* Creación de ticket desde el dashboard; al terminar se muestra la lista de tickets */}
      <CreateTicketModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        usuarioId={user?.id ?? 0}
        onSuccess={irATickets}
      />
    </div>
  );
}

export default DashboardPage;
