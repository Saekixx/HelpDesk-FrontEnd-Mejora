import { MapPin, TrendingUp } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { FlujoSemanal } from "../../types/dashboard/soporteDashboard.types";

interface FlujoTicketsCardProps {
  flujo: FlujoSemanal;
  title?: string;
  description?: string;
  className?: string;
}

const COLOR_ASIGNADOS = "#ff5722"; // Naranja corporativo
const COLOR_CERRADOS = "#10b981"; // Esmeralda / Verde

// Configuración de colores y etiquetas para el ChartContainer de Shadcn
const chartConfig = {
  asignados: {
    label: "Asignados",
    color: COLOR_ASIGNADOS,
  },
  cerrados: {
    label: "Cerrados",
    color: COLOR_CERRADOS,
  },
} satisfies ChartConfig;

// Puntos de la curva (mismo estilo que el gráfico del dashboard de administrador)
const crearPuntosCurva = (color: string) => ({
  dot: { r: 4, fill: color, stroke: "#ffffff", strokeWidth: 2 },
  activeDot: { r: 6, fill: color, stroke: "#ffffff", strokeWidth: 2 },
});

export const FlujoTicketsCard = ({
  flujo,
  title = "Mi flujo de tickets",
  description = "Tickets asignados vs. cerrados por ti (últimos 7 días)",
  className,
}: FlujoTicketsCardProps) => {
  const { resumen, dias } = flujo;

  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                {title}
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {description}
              </p>
            </div>
          </div>

          {/* Leyenda y badge de derivados */}
          <div className="flex items-center gap-4 self-start sm:self-auto flex-wrap">
            <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full inline-block"
                  style={{ backgroundColor: COLOR_ASIGNADOS }}
                />
                Asignados
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full inline-block"
                  style={{ backgroundColor: COLOR_CERRADOS }}
                />
                Cerrados
              </span>
            </div>

            <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              Derivados a in-situ: {resumen.derivados}
            </span>
          </div>
        </div>

        {/* Gráfico con ChartContainer de Shadcn / Recharts */}
        <div className="my-6 w-full">
          <ChartContainer config={chartConfig} className="h-48 w-full">
            <AreaChart
              data={dias}
              margin={{ top: 12, right: 25, left: 25, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="gradienteAsignados"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={COLOR_ASIGNADOS}
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLOR_ASIGNADOS}
                    stopOpacity={0.0}
                  />
                </linearGradient>
                <linearGradient
                  id="gradienteCerrados"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={COLOR_CERRADOS}
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLOR_CERRADOS}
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
                dataKey="asignados"
                stroke={COLOR_ASIGNADOS}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradienteAsignados)"
                {...crearPuntosCurva(COLOR_ASIGNADOS)}
              />
              <Area
                type="monotone"
                dataKey="cerrados"
                stroke={COLOR_CERRADOS}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradienteCerrados)"
                {...crearPuntosCurva(COLOR_CERRADOS)}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      </div>

      {/* Cajas resumen de la semana */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
        <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Asignados (semana)
          </p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {resumen.asignados}
          </p>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Cerrados por mí
          </p>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">
            {resumen.cerrados}
          </p>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Derivados a in-situ
          </p>
          <p
            className="text-xl font-extrabold mt-1"
            style={{ color: COLOR_ASIGNADOS }}
          >
            {resumen.derivados}
          </p>
        </div>
      </div>
    </Card>
  );
};
