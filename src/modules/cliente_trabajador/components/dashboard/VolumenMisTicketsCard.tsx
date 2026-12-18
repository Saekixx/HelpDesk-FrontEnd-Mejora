import { TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { VolumenSemanal } from "../../types/dashboard/trabajadorDashboard.types";
import { SeccionError } from "./SeccionEstado";

interface VolumenMisTicketsCardProps {
  volumen: VolumenSemanal | null; // null hasta la primera carga exitosa
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; el volumen previo se conserva
  onReintentar?: () => void;
  title?: string;
  description?: string;
  className?: string;
}

const COLOR_CREADOS = "#ff5722"; // Naranja corporativo
const ID_GRADIENTE = "gradienteTicketsTrabajador"; // Único para no colisionar con otros gráficos

// Configuración de colores y etiquetas para el ChartContainer de Shadcn
const chartConfig = {
  creados: {
    label: "Creados",
    color: COLOR_CREADOS,
  },
} satisfies ChartConfig;

// Placeholder del número de una caja resumen mientras carga la primera respuesta
const ValorSkeleton = () => (
  <Skeleton className="mx-auto h-7 w-10 align-middle" />
);

export const VolumenMisTicketsCard = ({
  volumen,
  loading = false,
  error = null,
  onReintentar,
  title = "Volumen de mis tickets",
  description = "Tickets creados por ti en los últimos 7 días",
  className,
}: VolumenMisTicketsCardProps) => {
  // Hasta la primera carga exitosa no hay datos fiables: skeleton o error, nunca ceros falsos
  const cargandoInicial = loading || (volumen === null && !error);
  const sinDatos = volumen === null;
  const dias = volumen?.dias ?? [];

  return (
    <Card
      className={cn(
        "bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between min-w-0 overflow-hidden",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight break-words">
                {title}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5 break-words">
                {description}
              </p>
            </div>
          </div>

          {/* Leyenda y badge de la semana */}
          <div className="flex items-center gap-4 self-start sm:self-auto flex-wrap">
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full inline-block"
                style={{ backgroundColor: COLOR_CREADOS }}
              />
              Creados
            </span>

            {cargandoInicial ? (
              <Skeleton className="h-7 w-36 rounded-full" />
            ) : (
              volumen && (
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-extrabold">
                  Últimos 7 días: {volumen.creados_semana}
                </span>
              )
            )}
          </div>
        </div>

        {/* Error de la última carga (el volumen previo, si existe, se mantiene debajo) */}
        {error && !loading && (
          <SeccionError
            mensaje={error}
            onReintentar={onReintentar}
            className="mt-5"
          />
        )}

        {/* Gráfico con ChartContainer de Shadcn / Recharts */}
        {cargandoInicial ? (
          <Skeleton
            role="status"
            aria-busy="true"
            aria-label="Cargando"
            className="my-6 h-48 w-full rounded-xl"
          />
        ) : sinDatos ? null : dias.length === 0 ? (
          <p className="my-6 h-48 flex items-center justify-center text-center text-sm font-medium text-slate-400">
            Aún no hay tickets registrados en este período.
          </p>
        ) : (
          <div className="my-6 w-full min-w-0">
            <ChartContainer config={chartConfig} className="h-48 w-full min-w-0">
              <AreaChart
                data={dias}
                margin={{ top: 12, right: 25, left: 25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={ID_GRADIENTE} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={COLOR_CREADOS}
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor={COLOR_CREADOS}
                      stopOpacity={0.0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="dia"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={12}
                  stroke="#64748b"
                  fontSize={12}
                  interval={0}
                />
                <ChartTooltip
                  cursor={{
                    stroke: "#cbd5e1",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area
                  type="monotone"
                  dataKey="creados"
                  stroke={COLOR_CREADOS}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill={`url(#${ID_GRADIENTE})`}
                  dot={{
                    r: 4,
                    fill: COLOR_CREADOS,
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                    fill: COLOR_CREADOS,
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ChartContainer>
          </div>
        )}
      </div>

      {/* Cajas resumen: ocultas si no hay datos (error en la primera carga) */}
      {!sinDatos || cargandoInicial ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Registrados (mes)
            </p>
            <p className="text-xl font-extrabold text-slate-900 mt-1">
              {cargandoInicial ? <ValorSkeleton /> : volumen?.registrados_mes}
            </p>
          </div>

          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              En atención activa
            </p>
            <p className="text-xl font-extrabold text-blue-600 mt-1">
              {cargandoInicial ? (
                <ValorSkeleton />
              ) : (
                volumen?.en_atencion_activa
              )}
            </p>
          </div>

          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Cerrados
            </p>
            <p className="text-xl font-extrabold text-emerald-600 mt-1">
              {cargandoInicial ? <ValorSkeleton /> : volumen?.cerrados_total}
            </p>
          </div>
        </div>
      ) : null}
    </Card>
  );
};
