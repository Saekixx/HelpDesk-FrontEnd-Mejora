import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertCircle,
  Building2,
  Calendar,
  Laptop,
  Loader2,
  RefreshCw,
  Ticket,
} from "lucide-react";
import { IncidentsByClientCard } from "../components/dashboard/IncidentsByClientCard";
import { CitasHoyCard } from "../components/dashboard/CitasHoyCard";
import { VolumenRequerimientosCard } from "../components/dashboard/VolumenRequerimientosCard";
import { AlertasLicenciasCard } from "../components/dashboard/AlertasLicenciasCard";
import { useDashboardAdmin } from "@/hooks/dashboard/useDashboardAdmin";
import { useNavigate } from "react-router-dom";

const DashboardSkeleton = () => {
  return (
    <div className="space-y-6" aria-label="Cargando dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            className="h-[132px] animate-pulse rounded-2xl border border-slate-200/80 bg-white"
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="h-72 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
          <Card className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        </div>
        <div className="space-y-6">
          <Card className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
          <Card className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-white" />
        </div>
      </div>
    </div>
  );
};

interface DashboardErrorProps {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}

const DashboardError = ({
  message,
  onRetry,
  isRetrying,
}: DashboardErrorProps) => {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-200/80 bg-white p-8 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-extrabold text-slate-900">
          No se pudo cargar el dashboard
        </h2>
        <p className="text-sm text-slate-500">{message}</p>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
        disabled={isRetrying}
      >
        {isRetrying ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <RefreshCw className="mr-2 h-4 w-4" />
        )}
        Reintentar
      </Button>
    </Card>
  );
};

function DashboardPage() {
  const navigate = useNavigate();
  const PREFIX = "/admin";
  const { data, loading, error, refetch } = useDashboardAdmin();

  const handleRefresh = () => {
    void refetch();
  };

  return (
    <div className="p-6 space-y-6">
      {/* 1. CABECERA DE LA PÁGINA */}
      <PageHeader
        category="Centro de Operaciones NOC / SOC"
        title="Dashboard de Operaciones IT"
        description="Monitoreo en tiempo real de tickets, citas, clientes, equipos y licencias"
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={loading}
            className="font-semibold"
          >
            {loading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            {loading ? "Actualizando..." : "Actualizar"}
          </Button>
        }
      />

      {loading && !data ? (
        <DashboardSkeleton />
      ) : error && !data ? (
        <DashboardError
          message={error}
          onRetry={handleRefresh}
          isRetrying={loading}
        />
      ) : data ? (
        <>
          {/* 2. FILA SUPERIOR: 4 TARJETAS DE MÉTRICAS (StatCards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Clientes"
              value={data.kpis.totalClientes.total}
              icon={<Building2 className="h-5 w-5 text-green-600" />}
              iconContainerClassName="bg-green-50 text-green-600"
              footerText={`${data.kpis.totalClientes.juridicas} jurídicos / ${data.kpis.totalClientes.naturales} naturales`}
            />
            <StatCard
              title="Tickets en Progreso"
              value={data.kpis.ticketsEnProgreso}
              icon={<Ticket className="h-5 w-5 text-orange-600" />}
              iconContainerClassName="bg-orange-50 text-orange-600"
            />
            <StatCard
              title="Citas Programadas Hoy"
              value={data.kpis.citasProgramadasHoy}
              icon={<Calendar className="h-5 w-5 text-blue-500" />}
              iconContainerClassName="bg-blue-50 text-blue-500"
            />
            <StatCard
              title="Equipos Operativos"
              value={data.kpis.equiposOperativos.operativos}
              secondaryValue={`/ ${data.kpis.equiposOperativos.total}`}
              icon={<Laptop className="h-5 w-5 text-emerald-600" />}
              iconContainerClassName="bg-emerald-50 text-emerald-600"
            />
          </div>

          {/* 3. SECCIÓN PRINCIPAL: DISTRIBUCIÓN DE 2 COLUMNAS (ASIMÉTRICA) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* COLUMNA IZQUIERDA (Ocupa 2 espacios): Gráficos y Tarjetas Anchas */}
            <div className="lg:col-span-2 space-y-6">
              <IncidentsByClientCard
                incidencias={data.incidenciasPorCliente}
              />

              <VolumenRequerimientosCard
                resumen={data.volumenRequerimientos.resumen}
                historialSemanal={data.volumenRequerimientos.historialSemanal}
              />
            </div>

            {/* COLUMNA DERECHA (Ocupa 1 espacio): Barra lateral */}
            <div className="space-y-6">
              <CitasHoyCard
                totalCitas={data.kpis.citasProgramadasHoy}
                citas={data.citasHoy}
                onVerAgendaCompleta={() =>
                  navigate(`${PREFIX}/cronograma-citas`)
                }
              />

              <AlertasLicenciasCard alertas={data.alertasLicencias} />
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default DashboardPage;
