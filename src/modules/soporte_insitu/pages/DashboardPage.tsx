import { useNavigate } from "react-router-dom";
import { CalendarClock, CheckCircle2, MapPin, Ticket } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { ROLE_BASE_PATH } from "@/types/roles";
import { MisVisitasHoyCard } from "../components/dashboard/MisVisitasHoyCard";
import { SemanaCampoCard } from "../components/dashboard/SemanaCampoCard";
import { SedesMapaCard } from "../components/dashboard/SedesMapaCard";
import { AlertasCampoCard } from "../components/dashboard/AlertasCampoCard";
import { insituDashboardMockData } from "../data/dashboardData";

const PREFIX = ROLE_BASE_PATH.SOPORTE_INSITU;
const RUTA_CRONOGRAMA = `${PREFIX}/cronograma-citas`;

// Texto del delta semanal de completadas: "+3 esta semana", "-2 esta semana", "0 esta semana"
const formatearDeltaSemana = (delta: number): string =>
  `${delta > 0 ? "+" : ""}${delta} esta semana`;

const obtenerClaseDelta = (delta: number): string => {
  if (delta > 0) return "font-bold text-emerald-600";
  if (delta < 0) return "font-bold text-rose-600";
  return "font-bold text-slate-500";
};

function DashboardPage() {
  const navigate = useNavigate();
  const { perfil, kpis, visitas_hoy, sedes_mapa, alertas_campo, semana_campo } =
    insituDashboardMockData;

  const irACronograma = () => navigate(RUTA_CRONOGRAMA);

  return (
    <div className="p-6 space-y-6">
      {/* 1. CABECERA DE LA PÁGINA */}
      <PageHeader
        category={`Trabajo en campo · ${perfil.zona_principal}`}
        title="Dashboard de Soporte In-Situ"
        description="Tus visitas de hoy, tickets derivados de tu zona y sedes asignadas, en tiempo real"
        actions={
          <Button
            variant="outline"
            onClick={irACronograma}
            className="font-semibold cursor-pointer"
          >
            Ver cronograma completo →
          </Button>
        }
      />

      {/* 2. FILA SUPERIOR: 4 TARJETAS DE MÉTRICAS (StatCards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Visitas programadas hoy"
          value={kpis.visitas_programadas_hoy}
          icon={<CalendarClock className="h-5 w-5 text-orange-600" />}
          iconContainerClassName="bg-orange-50 text-orange-600"
          trend="Hoy"
          trendClassName="text-orange-600 font-bold"
          footerText={`En ${kpis.sucursales_hoy} sucursales de tu zona`}
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800">
              Hoy
            </span>
          }
        />
        <StatCard
          title="Zona / sedes hoy"
          value={kpis.sucursales_hoy}
          icon={<MapPin className="h-5 w-5 text-blue-500" />}
          iconContainerClassName="bg-blue-50 text-blue-500"
          trend="sedes"
          trendClassName="font-bold text-slate-700"
          footerText={kpis.ruta_resumen}
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
              {perfil.zona_principal}
            </span>
          }
        />
        <StatCard
          title="Tickets derivados asignados"
          value={kpis.tickets_derivados_asignados}
          icon={<Ticket className="h-5 w-5 text-purple-600" />}
          iconContainerClassName="bg-purple-50 text-purple-600"
          footerText={`${kpis.derivados_insitu_count} derivado in-situ · ${kpis.en_espera_repuesto_count} en espera repuesto`}
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
              Asignados
            </span>
          }
        />
        <StatCard
          title="Citas completadas"
          value={kpis.citas_completadas_hoy}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />}
          iconContainerClassName="bg-emerald-50 text-emerald-600"
          trend={formatearDeltaSemana(kpis.completadas_semana_delta)}
          trendClassName={obtenerClaseDelta(kpis.completadas_semana_delta)}
          footerText="Citas cerradas por ti hoy"
          badge={
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              Completadas
            </span>
          }
        />
      </div>

      {/* 3. SECCIÓN PRINCIPAL: DISTRIBUCIÓN ASIMÉTRICA 8/4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLUMNA IZQUIERDA: visitas de hoy y semana en campo */}
        <div className="lg:col-span-8 space-y-6">
          {/* Este módulo aún no tiene detalle de ticket propio: el detalle de la visita vive en el cronograma */}
          <MisVisitasHoyCard
            visitas={visitas_hoy}
            onVerTicket={irACronograma}
          />
          <SemanaCampoCard semana={semana_campo} />
        </div>

        {/* COLUMNA DERECHA: sedes en mapa y alertas de campo */}
        <div className="lg:col-span-4 space-y-6">
          <SedesMapaCard
            sedes={sedes_mapa}
            zona={perfil.zona_principal}
            onVerCronograma={irACronograma}
          />
          <AlertasCampoCard alertas={alertas_campo} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
