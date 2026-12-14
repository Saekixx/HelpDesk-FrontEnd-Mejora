import { TrendingUp, Wrench } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { SemanaCampo } from "../../types/dashboard/insituDashboard.types";

interface SemanaCampoCardProps {
  semana: SemanaCampo;
  title?: string;
  description?: string;
  className?: string;
}

const COLOR_PROGRAMADAS = "#ff5722"; // Naranja corporativo
const COLOR_COMPLETADAS = "#10b981"; // Esmeralda / Verde

// Configuración de colores y etiquetas para el ChartContainer de Shadcn
const chartConfig = {
  programadas: {
    label: "Programadas",
    color: COLOR_PROGRAMADAS,
  },
  completadas: {
    label: "Completadas",
    color: COLOR_COMPLETADAS,
  },
} satisfies ChartConfig;

// Puntos de la curva (mismo estilo que el gráfico de soporte remoto)
const crearPuntosCurva = (color: string) => ({
  dot: { r: 4, fill: color, stroke: "#ffffff", strokeWidth: 2 },
  activeDot: { r: 6, fill: color, stroke: "#ffffff", strokeWidth: 2 },
});

export const SemanaCampoCard = ({
  semana,
  title = "Mi semana en campo",
  description = "Visitas programadas vs. completadas (últimos 7 días)",
  className,
}: SemanaCampoCardProps) => {
  // El backend in-situ no informa repuestos en espera: sin dato no se muestra un 0 inventado
  const tieneRepuestos = typeof semana.en_espera_repuesto_semana === "number";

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

          {/* Leyenda y badge de repuestos */}
          <div className="flex items-center gap-4 self-start sm:self-auto flex-wrap">
            <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full inline-block"
                  style={{ backgroundColor: COLOR_PROGRAMADAS }}
                />
                Programadas
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-full inline-block"
                  style={{ backgroundColor: COLOR_COMPLETADAS }}
                />
                Completadas
              </span>
            </div>

            {tieneRepuestos && (
              <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <Wrench className="h-3.5 w-3.5" />
                En espera de repuesto: {semana.en_espera_repuesto_semana}
              </span>
            )}
          </div>
        </div>

        {/* Gráfico con ChartContainer de Shadcn / Recharts */}
        <div className="my-6 w-full">
          <ChartContainer config={chartConfig} className="h-48 w-full">
            <AreaChart
              data={semana.dias}
              margin={{ top: 12, right: 25, left: 25, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="gradienteProgramadasCampo"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={COLOR_PROGRAMADAS}
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLOR_PROGRAMADAS}
                    stopOpacity={0.0}
                  />
                </linearGradient>
                <linearGradient
                  id="gradienteCompletadasCampo"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor={COLOR_COMPLETADAS}
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="95%"
                    stopColor={COLOR_COMPLETADAS}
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
                dataKey="programadas"
                stroke={COLOR_PROGRAMADAS}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradienteProgramadasCampo)"
                {...crearPuntosCurva(COLOR_PROGRAMADAS)}
              />
              <Area
                type="monotone"
                dataKey="completadas"
                stroke={COLOR_COMPLETADAS}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradienteCompletadasCampo)"
                {...crearPuntosCurva(COLOR_COMPLETADAS)}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      </div>

      {/* Cajas resumen de la semana */}
      <div
        className={cn(
          "grid grid-cols-1 gap-3 pt-4 border-t border-slate-100",
          tieneRepuestos ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Completadas (semana)
          </p>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">
            {semana.completadas_semana}
          </p>
        </div>

        <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Programadas (semana)
          </p>
          <p className="text-xl font-extrabold text-slate-900 mt-1">
            {semana.programadas_semana}
          </p>
        </div>

        {tieneRepuestos && (
          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              En espera de repuesto
            </p>
            <p
              className="text-xl font-extrabold mt-1"
              style={{ color: COLOR_PROGRAMADAS }}
            >
              {semana.en_espera_repuesto_semana}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
};
