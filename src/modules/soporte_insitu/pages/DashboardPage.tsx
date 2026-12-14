import type { ReactNode } from "react";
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
import type {
  AlertaCampoItem,
  SedeMapaItem,
} from "../types/dashboard/insituDashboard.types";

const PREFIX = ROLE_BASE_PATH.SOPORTE_INSITU;
const RUTA_CRONOGRAMA = `${PREFIX}/cronograma-citas`;

// Parámetros de las consultas del dashboard (el servicio los acota a los rangos del backend)
const LIMITE_COLA = 10;
const DIAS_FLUJO = 7;

// Valor mostrado en un KPI cuando no hay dato disponible (error en la primera carga)
const KPI_SIN_DATO = "—";

// El backend in-situ no expone sedes ni alertas: listas estables (misma referencia en cada render)
const SIN_SEDES: SedeMapaItem[] = [];
const SIN_ALERTAS: AlertaCampoItem[] = [];

function DashboardPage() {
  const navigate = useNavigate();
  const kpisState = useSoporteInsituKpis();
  const colaState = useColaTrabajoInsitu(LIMITE_COLA);
  const flujoState = useFlujoCitasInsitu(DIAS_FLUJO);

  // Skeleton solo en la carga inicial; los refetch conservan los datos visibles sin parpadeo
  const kpisCargando = kpisState.loading && !kpisState.data;
  const colaCargando = colaState.loading && !colaState.data;
  const flujoCargando = flujoState.loading && !flujoState.data;

  const irACronograma = () => navigate(RUTA_CRONOGRAMA);

  const valorKpi = (valor: number | undefined): ReactNode =>
    kpisCargando ? (
      <Skeleton className="inline-block h-8 w-14 align-middle" />
    ) : (
      (valor ?? KPI_SIN_DATO)
    );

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
        <StatCard title="Visitas programadas hoy" value={valorKpi(kpisState.data?.citas_hoy)} icon={<CalendarClock className="h-5 w-5 text-orange-600" />} iconContainerClassName="bg-orange-50 text-orange-600" trend="Hoy" trendClassName="text-orange-600 font-bold" footerText="Citas del día" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">Hoy</span>} />
        <StatCard title="En camino" value={valorKpi(kpisState.data?.en_camino)} icon={<MapPin className="h-5 w-5 text-blue-500" />} iconContainerClassName="bg-blue-50 text-blue-500" trend="en curso" trendClassName="font-bold text-slate-700" footerText="Visitas en curso" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">En camino</span>} />
        <StatCard title="Tickets derivados asignados" value={KPI_SIN_DATO} icon={<Ticket className="h-5 w-5 text-purple-600" />} iconContainerClassName="bg-purple-50 text-purple-600" footerText="Sin endpoint disponible" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">Asignados</span>} />
        <StatCard title="Citas completadas" value={valorKpi(kpisState.data?.completadas_semana)} icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} iconContainerClassName="bg-emerald-50 text-emerald-600" trend="esta semana" trendClassName="font-bold text-emerald-600" footerText="Citas cerradas" badge={<span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Completadas</span>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {colaState.error && !colaCargando && <SeccionError mensaje={colaState.error} onReintentar={colaState.refetch} />}
          <MisVisitasHoyCard visitas={colaState.data ?? []} onVerTicket={irACronograma} />
          {flujoState.error && !flujoCargando && <SeccionError mensaje={flujoState.error} onReintentar={flujoState.refetch} />}
          {flujoState.data && <SemanaCampoCard semana={flujoState.data} />}
        </div>
        <div className="lg:col-span-4 space-y-6">
          <SedesMapaCard sedes={SIN_SEDES} zona="Zona" onVerCronograma={irACronograma} />
          <AlertasCampoCard alertas={SIN_ALERTAS} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
