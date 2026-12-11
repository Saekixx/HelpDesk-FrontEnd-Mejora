import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Clock, LifeBuoy, MapPin, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { CreateTicketModal } from "@/components/ticket/CreateTicketModal";
import { useAuth } from "@/context/useAuth";
import { ROLE_BASE_PATH } from "@/types/roles";
import { AvisosImportantesCard } from "../components/dashboard/AvisosImportantesCard";
import { MisTicketsRecientesCard } from "../components/dashboard/MisTicketsRecientesCard";
import { TuTecnicoAsignadoCard } from "../components/dashboard/TuTecnicoAsignadoCard";
import { VolumenMisTicketsCard } from "../components/dashboard/VolumenMisTicketsCard";
import { trabajadorDashboardMockData } from "../data/dashboardData";

const PREFIX = ROLE_BASE_PATH.CLIENTE_TRABAJADOR;
const RUTA_TICKETS = `${PREFIX}/tickets`;

// Texto del delta semanal de cerrados: "+1 esta semana", "-2 esta semana", "0 esta semana"
const formatearDeltaSemana = (delta: number): string =>
  `${delta > 0 ? "+" : ""}${delta} esta semana`;

const obtenerClaseDelta = (delta: number): string => {
  if (delta > 0) return "font-bold text-emerald-600";
  if (delta < 0) return "font-bold text-rose-600";
  return "font-bold text-slate-500";
};

function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const {
    perfil,
    kpis,
    tickets_recientes,
    tecnico_asignado,
    avisos,
    volumen_semanal,
  } = trabajadorDashboardMockData;

  const irATickets = () => navigate(RUTA_TICKETS);

  // El detalle del ticket incluye el chat con el soporte, por eso todas las acciones apuntan a él
  const irADetalleDeTicket = (idTicket: number) =>
    navigate(`${RUTA_TICKETS}/${idTicket}`);

  return (
    <div className="p-6 space-y-6">
      {/* 1. CABECERA DE LA PÁGINA */}
      <PageHeader
        category="Mi espacio de soporte"
        title={`Hola, ${perfil.nombre_completo}`}
        description={`Seguimiento en tiempo real de tus tickets, tu equipo y tu técnico asignado. Empresa: ${perfil.empresa} · ${perfil.sucursal} · ${perfil.area}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={irATickets}
              className="font-semibold cursor-pointer"
            >
              Ver todos mis tickets →
            </Button>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#ff5722] hover:bg-[#f4511e] text-white font-bold rounded-xl shadow-sm cursor-pointer"
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Ticket
            </Button>
          </>
        }
      />

      {/* 2. FILA SUPERIOR: 4 TARJETAS DE MÉTRICAS (StatCards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Pendientes de asignación"
          value={kpis.pendientes_asignacion}
          icon={<Clock className="h-5 w-5 text-amber-600" />}
          iconContainerClassName="bg-amber-50 text-amber-600"
          trend="Esperando técnico"
          trendClassName="font-bold text-amber-700"
          footerText="Tickets Pendiente · Reabierto"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
              En espera
            </span>
          }
        />
        <StatCard
          title="En atención"
          value={kpis.en_atencion}
          icon={<LifeBuoy className="h-5 w-5 text-blue-600" />}
          iconContainerClassName="bg-blue-50 text-blue-600"
          trend="activos"
          trendClassName="font-bold text-blue-600"
          footerText="Asignado + En Progreso"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              Activo
            </span>
          }
        />
        <StatCard
          title="Visita técnica / en espera"
          value={kpis.visita_o_espera}
          icon={<MapPin className="h-5 w-5 text-purple-600" />}
          iconContainerClassName="bg-purple-50 text-purple-600"
          footerText="Derivado InSitu · En Espera Repuesto"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
              Programado
            </span>
          }
        />
        <StatCard
          title="Cerrados"
          value={kpis.cerrados}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconContainerClassName="bg-emerald-50 text-emerald-600"
          trend={formatearDeltaSemana(kpis.cerrados_semana_delta)}
          trendClassName={obtenerClaseDelta(kpis.cerrados_semana_delta)}
          footerText="Tickets resueltos por ti"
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
            tickets={tickets_recientes}
            totalTickets={volumen_semanal.registrados_mes}
            onSelectTicket={(ticket) => irADetalleDeTicket(ticket.id_ticket)}
          />
          <VolumenMisTicketsCard volumen={volumen_semanal} />
        </div>

        {/* COLUMNA DERECHA: técnico asignado y avisos */}
        <div className="lg:col-span-4 space-y-6">
          <TuTecnicoAsignadoCard
            tecnico={tecnico_asignado}
            onAbrirChat={irADetalleDeTicket}
            onVerDetalle={irADetalleDeTicket}
          />
          <AvisosImportantesCard
            avisos={avisos}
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
