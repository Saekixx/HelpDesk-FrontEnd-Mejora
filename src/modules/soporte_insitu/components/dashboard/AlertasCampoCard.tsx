import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type {
  AlertaCampoItem,
  TonoAlertaCampo,
} from "../../types/dashboard/insituDashboard.types";

interface AlertasCampoCardProps {
  alertas: AlertaCampoItem[];
  className?: string;
}

interface EstiloTono {
  contenedor: string; // Fondo + borde tintado de la sub-tarjeta
  badge: string; // Clases del badge de estado
  meta: string; // Color del texto resaltado (meta derecha)
}

// Estilos por tono de alerta (literales completos para que Tailwind los detecte)
const ESTILO_POR_TONO: Record<TonoAlertaCampo, EstiloTono> = {
  ambar: {
    contenedor: "bg-amber-50/70 border-amber-200/80",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    meta: "text-amber-800",
  },
  naranja: {
    contenedor: "bg-orange-50/60 border-orange-200/80",
    badge: "bg-orange-100 text-orange-700 border-orange-300",
    meta: "text-orange-700",
  },
  esmeralda: {
    contenedor: "bg-emerald-50/60 border-emerald-200/80",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    meta: "text-emerald-700",
  },
};

// Sub-tarjeta individual de una alerta de campo
const AlertaRow = ({ alerta }: { alerta: AlertaCampoItem }) => {
  const estilo = ESTILO_POR_TONO[alerta.tono];

  return (
    <article
      className={cn("rounded-xl border p-4 space-y-2.5", estilo.contenedor)}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-bold text-slate-900 leading-snug min-w-0">
          {alerta.titulo}
        </h3>
        <span
          className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap shrink-0",
            estilo.badge,
          )}
        >
          {alerta.estado_badge_texto}
        </span>
      </div>

      <p className="text-xs font-medium text-slate-600">
        <span className="font-mono font-bold tracking-wider">
          PIN {alerta.pin}
        </span>{" "}
        · {alerta.detalle_equipo}
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-medium">
        <span className="text-slate-500">{alerta.meta_izquierda}</span>
        <span className={cn("font-bold sm:text-right", estilo.meta)}>
          {alerta.meta_derecha}
        </span>
      </div>
    </article>
  );
};

export const AlertasCampoCard = ({
  alertas,
  className,
}: AlertasCampoCardProps) => {
  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Alertas de campo
            </h2>
          </div>

          <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold shrink-0">
            Requieren acción
          </span>
        </div>

        {/* Listado de alertas */}
        {alertas.length === 0 ? (
          <div className="my-6 flex flex-col items-center gap-2 text-center">
            <CheckCircle2
              className="h-6 w-6 text-emerald-500"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-slate-400">
              No tienes alertas de campo pendientes.
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {alertas.map((alerta) => (
              <li key={alerta.id_alerta}>
                <AlertaRow alerta={alerta} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
