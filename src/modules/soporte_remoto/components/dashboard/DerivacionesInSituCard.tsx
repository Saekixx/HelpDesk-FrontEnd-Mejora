import { useMemo } from "react";
import { UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type {
  DerivacionInSituItem,
  TicketEstado,
} from "../../types/dashboard/soporteDashboard.types";
import {
  esFechaDeHoy,
  obtenerConfigEstadoTicket,
} from "../../utils/soporteDashboard.helpers";
import { SeccionError, SkeletonBadge, SkeletonFilas } from "./SeccionEstado";

interface DerivacionesInSituCardProps {
  derivaciones: DerivacionInSituItem[];
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; las derivaciones previas se conservan
  onReintentar?: () => void;
  className?: string;
}

interface TonoDerivacion {
  contenedor: string; // Fondo + borde tintado de la sub-tarjeta
  observacion: string; // Color del texto de la observación resaltada
}

// Tono de la sub-tarjeta según el estado del ticket (literales completos para Tailwind)
const TONO_POR_ESTADO: Partial<Record<TicketEstado, TonoDerivacion>> = {
  En_Espera_Repuesto: {
    contenedor: "bg-amber-50/70 border-amber-200/80",
    observacion: "text-amber-800",
  },
  Derivado_InSitu: {
    contenedor: "bg-orange-50/60 border-orange-200/80",
    observacion: "text-orange-700",
  },
  Cerrado: {
    contenedor: "bg-emerald-50/60 border-emerald-200/80",
    observacion: "text-emerald-700",
  },
};

const TONO_NEUTRO: TonoDerivacion = {
  contenedor: "bg-slate-50/60 border-slate-200/80",
  observacion: "text-slate-700",
};

// Sub-tarjeta individual de una derivación in-situ
const DerivacionRow = ({
  derivacion,
}: {
  derivacion: DerivacionInSituItem;
}) => {
  const config = obtenerConfigEstadoTicket(derivacion.estado_ticket);
  const tono = TONO_POR_ESTADO[derivacion.estado_ticket] ?? TONO_NEUTRO;

  return (
    <article
      className={cn("rounded-xl border p-4 space-y-2.5", tono.contenedor)}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-bold text-slate-900 leading-snug min-w-0">
          {derivacion.asunto}, {derivacion.sucursal}
        </h3>
        <span
          className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap shrink-0",
            config.fondo,
            config.texto,
            config.borde,
          )}
        >
          {config.etiqueta}
        </span>
      </div>

      <span className="inline-block font-mono text-[11px] font-bold tracking-wider bg-white/80 text-slate-700 border border-slate-200/80 px-2 py-0.5 rounded-md">
        PIN {derivacion.pin}
      </span>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs font-medium">
        <span className="text-slate-500">
          Tec. {derivacion.tecnico_asignado} · {derivacion.franja_horaria}
        </span>
        <span className={cn("font-bold sm:text-right", tono.observacion)}>
          {derivacion.observacion_estado}
        </span>
      </div>
    </article>
  );
};

export const DerivacionesInSituCard = ({
  derivaciones,
  loading = false,
  error = null,
  onReintentar,
  className,
}: DerivacionesInSituCardProps) => {
  const visitasHoy = useMemo(
    () => derivaciones.filter((d) => esFechaDeHoy(d.fecha_programada)).length,
    [derivaciones],
  );

  // Sin derivaciones y con error no hay datos fiables: no se muestra el conteo ni "lista vacía"
  const sinDatosFiables = loading || (!!error && derivaciones.length === 0);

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
              <UserCheck className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Derivaciones in-situ
            </h2>
          </div>

          {loading ? (
            <SkeletonBadge className="shrink-0" />
          ) : (
            !sinDatosFiables && (
              <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold shrink-0">
                Hoy: {visitasHoy} {visitasHoy === 1 ? "visita" : "visitas"}
              </span>
            )
          )}
        </div>

        {/* Error de la última carga (las derivaciones previas, si existen, se mantienen debajo) */}
        {error && !loading && (
          <SeccionError
            mensaje={error}
            onReintentar={onReintentar}
            className="mt-5"
          />
        )}

        {/* Listado de derivaciones */}
        {loading ? (
          <SkeletonFilas cantidad={2} alto="h-28" className="mt-5" />
        ) : derivaciones.length === 0 ? (
          !error && (
            <p className="my-6 text-center text-sm font-medium text-slate-400">
              No tienes derivaciones in-situ activas.
            </p>
          )
        ) : (
          <ul className="mt-5 space-y-3">
            {derivaciones.map((derivacion) => (
              <li key={derivacion.id_cita}>
                <DerivacionRow derivacion={derivacion} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
