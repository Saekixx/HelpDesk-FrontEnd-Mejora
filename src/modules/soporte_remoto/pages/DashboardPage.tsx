import { useNavigate } from "react-router-dom";
import { Clock, MapPin, MessagesSquare, Ticket } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { ROLE_BASE_PATH } from "@/types/roles";
import { ColaTrabajoCard } from "../components/dashboard/ColaTrabajoCard";
import { FlujoTicketsCard } from "../components/dashboard/FlujoTicketsCard";
import { ChatsActivosCard } from "../components/dashboard/ChatsActivosCard";
import { DerivacionesInSituCard } from "../components/dashboard/DerivacionesInSituCard";
import { soporteDashboardMockData } from "../data/dashboardData";

const PREFIX = ROLE_BASE_PATH.SOPORTE_REMOTO;
const RUTA_TICKETS = `${PREFIX}/tickets`;

function DashboardPage() {
  const navigate = useNavigate();
  const {
    kpis,
    cola_trabajo,
    chats_activos,
    derivaciones_insitu,
    flujo_semanal,
  } = soporteDashboardMockData;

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
        <StatCard
          title="Tickets abiertos"
          value={kpis.tickets_abiertos}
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
          value={kpis.en_espera}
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
          value={kpis.en_chat_activo}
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
          value={kpis.derivados_semana}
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
            tickets={cola_trabajo}
            onAbrirChat={(ticket) => irAChatDeTicket(ticket.id_ticket)}
          />
          <FlujoTicketsCard flujo={flujo_semanal} />
        </div>

        {/* COLUMNA DERECHA: chats activos y derivaciones in-situ */}
        <div className="lg:col-span-4 space-y-6">
          <ChatsActivosCard chats={chats_activos} onAbrirBandeja={irATickets} />
          <DerivacionesInSituCard derivaciones={derivaciones_insitu} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
