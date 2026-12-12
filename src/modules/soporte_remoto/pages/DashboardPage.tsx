import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, MapPin, MessagesSquare, Ticket } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_BASE_PATH } from "@/types/roles";
import { ColaTrabajoCard } from "../components/dashboard/ColaTrabajoCard";
import { FlujoTicketsCard } from "../components/dashboard/FlujoTicketsCard";
import { ChatsActivosCard } from "../components/dashboard/ChatsActivosCard";
import { DerivacionesInSituCard } from "../components/dashboard/DerivacionesInSituCard";
import { SeccionError } from "../components/dashboard/SeccionEstado";
import {
  useChatsActivosSoporte,
  useColaTrabajoSoporte,
  useDerivacionesInSituSoporte,
  useFlujoTicketsSoporte,
  useSoporteKpis,
} from "../hooks";

const PREFIX = ROLE_BASE_PATH.SOPORTE_REMOTO;
const RUTA_TICKETS = `${PREFIX}/tickets`;

// Parámetros de las consultas del dashboard (el servicio los acota a los rangos del backend)
const LIMITE_COLA_TRABAJO = 10;
const DIAS_FLUJO_TICKETS = 7;

// Valor mostrado en un KPI cuando no hay dato disponible (error en la primera carga)
const KPI_SIN_DATO = "—";

function DashboardPage() {
  const navigate = useNavigate();

  // Cada sección carga y se refresca de forma independiente (un endpoint por hook)
  const kpisState = useSoporteKpis();
  const colaState = useColaTrabajoSoporte(LIMITE_COLA_TRABAJO);
  const derivacionesState = useDerivacionesInSituSoporte();
  const flujoState = useFlujoTicketsSoporte(DIAS_FLUJO_TICKETS);
  // Desacoplado de los endpoints de tickets/citas: hoy sin datos (ver el hook)
  const chatsState = useChatsActivosSoporte();

  // Skeleton solo en la carga inicial; los refetch conservan los datos visibles sin parpadeo
  const kpisCargando = kpisState.loading && !kpisState.data;
  const colaCargando = colaState.loading && !colaState.data;
  const derivacionesCargando =
    derivacionesState.loading && !derivacionesState.data;
  const flujoCargando = flujoState.loading && !flujoState.data;

  const chatsActivos = chatsState.data ?? [];

  const valorKpi = (valor: number | undefined): ReactNode =>
    kpisCargando ? (
      <Skeleton className="inline-block h-8 w-14 align-middle" />
    ) : (
      (valor ?? KPI_SIN_DATO)
    );

  const irATickets = () => navigate(RUTA_TICKETS);

  // El chat vive dentro del detalle del ticket: se abre el del ticket indicado
  const irAChatDeTicket = (idTicket: number) =>
    navigate(`${RUTA_TICKETS}/${idTicket}`);

  return (
    <div className="p-6 space-y-6">
      {/* 1. CABECERA DE LA PÁGINA */}
      <PageHeader
        category="Cola de trabajo • Soporte remoto"
        title="Dashboard de Soporte Remoto"
        description="Tu cola de tickets, conversaciones activas y derivaciones in-situ en tiempo real"
        actions={
          <Button
            variant="outline"
            onClick={irATickets}
            className="font-semibold cursor-pointer"
          >
            Ver mis tickets →
          </Button>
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
          title="Tickets abiertos"
          value={valorKpi(kpisState.data?.tickets_abiertos)}
          icon={<Ticket className="h-5 w-5 text-orange-600" />}
          iconContainerClassName="bg-orange-50 text-orange-600"
          trend="Asignación automática"
          trendClassName="text-orange-600 font-bold"
          footerText="Casos activos en tu cola"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">
              Abiertos
            </span>
          }
        />
        <StatCard
          title="En espera"
          value={valorKpi(kpisState.data?.en_espera)}
          icon={<Clock className="h-5 w-5 text-amber-600" />}
          iconContainerClassName="bg-amber-50 text-amber-600"
          footerText="Esperando cliente o repuesto"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
              En espera
            </span>
          }
        />
        <StatCard
          title="En chat activo"
          value={chatsActivos.length}
          icon={<MessagesSquare className="h-5 w-5 text-blue-500" />}
          iconContainerClassName="bg-blue-50 text-blue-500"
          footerText="Conversaciones abiertas con clientes"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              Conversando
            </span>
          }
        />
        <StatCard
          title="Derivados por mí"
          value={valorKpi(kpisState.data?.derivados_semana)}
          icon={<MapPin className="h-5 w-5 text-purple-600" />}
          iconContainerClassName="bg-purple-50 text-purple-600"
          trend="esta semana"
          trendClassName="font-bold text-slate-700"
          footerText="Derivado InSitu · En Espera Repuesto"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
              En visita
            </span>
          }
        />
      </div>

      {/* 3. SECCIÓN PRINCIPAL: DISTRIBUCIÓN ASIMÉTRICA 8/4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA IZQUIERDA: cola de trabajo y flujo de tickets */}
        <div className="lg:col-span-8 space-y-6">
          <ColaTrabajoCard
            tickets={colaState.data ?? []}
            loading={colaCargando}
            error={colaState.error}
            onReintentar={colaState.refetch}
            onAbrirChat={(ticket) => irAChatDeTicket(ticket.id_ticket)}
          />
          <FlujoTicketsCard
            flujo={flujoState.data}
            loading={flujoCargando}
            error={flujoState.error}
            onReintentar={flujoState.refetch}
          />
        </div>

        {/* COLUMNA DERECHA: chats activos y derivaciones in-situ */}
        <div className="lg:col-span-4 space-y-6">
          <ChatsActivosCard chats={chatsActivos} onAbrirBandeja={irATickets} />
          <DerivacionesInSituCard
            derivaciones={derivacionesState.data ?? []}
            loading={derivacionesCargando}
            error={derivacionesState.error}
            onReintentar={derivacionesState.refetch}
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
