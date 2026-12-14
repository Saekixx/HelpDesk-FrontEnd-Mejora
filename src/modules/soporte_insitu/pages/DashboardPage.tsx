import { useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, MapPin, Ticket } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_BASE_PATH } from "@/types/roles";
import { MisVisitasHoyCard } from "../components/dashboard/MisVisitasHoyCard";
import { SemanaCampoCard } from "../components/dashboard/SemanaCampoCard";
import { SedesMapaCard } from "../components/dashboard/SedesMapaCard";
import { AlertasCampoCard } from "../components/dashboard/AlertasCampoCard";
import { SeccionError } from "../components/dashboard/SeccionEstado";
import {
  useColaTrabajoInsitu,
  useFlujoCitasInsitu,
  useSoporteInsituKpis,
} from "../hooks";
import type { VisitaHoyItem } from "../types/dashboard/insituDashboard.types";
import type { SoporteInsituColaCitaApi } from "../types/dashboard/soporteInsituApi.types";

const PREFIX = ROLE_BASE_PATH.SOPORTE_INSITU;
const RUTA_CRONOGRAMA = `${PREFIX}/cronograma-citas`;

const LIMITE_COLA = 10;
const DIAS_FLUJO = 7;

const mapearColaAVisita = (c: SoporteInsituColaCitaApi): VisitaHoyItem => ({
  id_cita: c.idCita,
  id_ticket: c.idTicket,
  pin: c.pin,
  asunto: c.asunto,
  franja_horaria: c.franjaHoraria,
  cliente_nombre: c.clienteNombre,
  sucursal_nombre: c.sucursalNombre,
  zona_nombre: "",
  equipo_codigo: c.equipoCodigo,
  equipo_modelo: c.equipoModelo,
  estado_cita: c.estadoCita as VisitaHoyItem["estado_cita"],
  estado_ticket: c.estadoTicket as VisitaHoyItem["estado_ticket"],
});

function DashboardPage() {
  const navigate = useNavigate();
  const kpisState = useSoporteInsituKpis();
  const colaState = useColaTrabajoInsitu(LIMITE_COLA);
  const flujoState = useFlujoCitasInsitu(DIAS_FLUJO);

  const kpisCargando = kpisState.loading && !kpisState.data;
  const colaCargando = colaState.loading && !colaState.data;
  const flujoCargando = flujoState.loading && !flujoState.data;

  // Convierte la respuesta del backend (cola de citas) al formato que consume MisVisitasHoyCard
  const visitas = (colaState.data ?? []).map(mapearColaAVisita);
  // El backend in-situ no expone sedes ni alertas; se mantienen vacías hasta tener endpoints
  const sedes = [] as never[];
  const alertas = [] as never[];

  const semana = flujoState.data
    ? {
        completadas_semana: flujoState.data.completadasSemana,
        programadas_semana: flujoState.data.asignadasSemana,
        en_espera_repuesto_semana: 0,
        dias: flujoState.data.dias.map((d) => ({
          dia: d.dia as never,
          programadas: d.asignadas,
          completadas: d.completadas,
        })),
      }
    : undefined;

  const irACronograma = () => navigate(RUTA_CRONOGRAMA);

  const valorKpi = (v: number | undefined) =>
    kpisCargando ? <Skeleton className="inline-block h-8 w-14 align-middle" /> : (v ?? "—");

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        category="Trabajo en campo"
        title="Dashboard de Soporte In-Situ"
        description="Tus visitas de hoy y agenda semanal en tiempo real"
        actions={
          <Button variant="outline" onClick={irACronograma} className="font-semibold cursor-pointer">
            Ver cronograma completo →
          </Button>
        }
      />

      {kpisState.error && !kpisCargando && (
        <SeccionError mensaje={kpisState.error} onReintentar={kpisState.refetch} className="col-span-full" />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Visitas programadas hoy" value={valorKpi(kpisState.data?.citasHoy)} icon={<CalendarClock className="h-5 w-5 text-orange-600" />} iconContainerClassName="bg-orange-50 text-orange-600" trend="Hoy" trendClassName="text-orange-600 font-bold" footerText="Citas del día" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">Hoy</span>} />
        <StatCard title="En camino" value={valorKpi(kpisState.data?.enCamino)} icon={<MapPin className="h-5 w-5 text-blue-500" />} iconContainerClassName="bg-blue-50 text-blue-500" trend="en curso" trendClassName="font-bold text-slate-700" footerText="Visitas en curso" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">En camino</span>} />
        <StatCard title="Tickets derivados asignados" value={0} icon={<Ticket className="h-5 w-5 text-purple-600" />} iconContainerClassName="bg-purple-50 text-purple-600" footerText="Sin endpoint disponible" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">Asignados</span>} />
        <StatCard title="Citas completadas" value={valorKpi(kpisState.data?.completadasEstaSemana)} icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} iconContainerClassName="bg-emerald-50 text-emerald-600" trend="esta semana" trendClassName="font-bold text-emerald-600" footerText="Citas cerradas" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Completadas</span>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {colaState.error && !colaCargando && <SeccionError mensaje={colaState.error} onReintentar={colaState.refetch} />}
          <MisVisitasHoyCard visitas={visitas} onVerTicket={irACronograma} />
          {flujoState.error && !flujoCargando && <SeccionError mensaje={flujoState.error} onReintentar={flujoState.refetch} />}
          {semana && <SemanaCampoCard semana={semana as never} />}
        </div>
        <div className="lg:col-span-4 space-y-6">
          <SedesMapaCard sedes={sedes as never} zona="Zona" onVerCronograma={irACronograma} />
          <AlertasCampoCard alertas={alertas as never} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
