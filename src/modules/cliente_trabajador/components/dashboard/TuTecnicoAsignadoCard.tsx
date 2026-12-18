import { Clock, Headset, MessageCircle, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  TecnicoAsignadoData,
  VisitaInSituInfo,
} from "../../types/dashboard/trabajadorDashboard.types";
import {
  esIdTicketValido,
  obtenerInicialesTrabajador,
} from "../../utils/trabajadorDashboard.helpers";
import { SeccionError, SkeletonBadge } from "./SeccionEstado";

interface TuTecnicoAsignadoCardProps {
  // null = aún no cargado; { tecnico: null } = cargado y sin técnico asignado
  data: TecnicoAsignadoData | null;
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; el técnico previo se conserva
  onReintentar?: () => void;
  onAbrirChat?: (idTicket: number) => void;
  onVerDetalle?: (idTicket: number) => void;
  className?: string;
}

// Antepone "Tec." al nombre solo si todavía no lo trae (el backend puede enviarlo ya prefijado)
const formatearNombreTecnicoVisita = (nombre: string): string =>
  /^tec\.?\s/i.test(nombre.trim()) ? nombre.trim() : `Tec. ${nombre.trim()}`;

// Sub-tarjeta con la visita técnica programada del ticket
const VisitaInSituBlock = ({ visita }: { visita: VisitaInSituInfo }) => (
  <div className="border border-slate-200/80 rounded-xl p-4 mt-3 space-y-2.5">
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <Clock className="h-3.5 w-3.5 text-slate-400" />
        {visita.franja_horaria}
      </span>
      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border bg-purple-50 text-purple-700 border-purple-200">
        {visita.estado_badge}
      </span>
    </div>

    <div className="space-y-0.5">
      <h3 className="text-sm font-bold text-slate-900">
        Visita técnica · {visita.sucursal}
      </h3>
      <p className="text-xs text-slate-500 font-medium">{visita.descripcion}</p>
    </div>

    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <UserRound className="h-3.5 w-3.5 text-slate-400" />
        {formatearNombreTecnicoVisita(visita.tecnico_nombre)}
      </span>
      <span className="text-xs font-extrabold text-emerald-600">
        {visita.fecha_etiqueta}
      </span>
    </div>
  </div>
);

const MOTIVO_SIN_DESTINO = "No se pudo identificar el ticket";

export const TuTecnicoAsignadoCard = ({
  data,
  loading = false,
  error = null,
  onReintentar,
  onAbrirChat,
  onVerDetalle,
  className,
}: TuTecnicoAsignadoCardProps) => {
  const tecnico = data?.tecnico ?? null;
  // Distingue "aún no cargado" (data === null) de "cargado sin técnico" (data.tecnico === null)
  const cargandoInicial = loading || (data === null && !error);
  const sinDatos = data === null;
  // Un id no resuelto (0) nunca debe usarse como destino: los botones se deshabilitan
  const puedeNavegar = tecnico !== null && esIdTicketValido(tecnico.id_ticket);

  return (
    <Card
      className={cn(
        "bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between min-w-0",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Headset className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight break-words">
                Tu técnico asignado
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Quién atiende tu caso ahora
              </p>
            </div>
          </div>

          {cargandoInicial ? (
            <SkeletonBadge className="shrink-0" />
          ) : (
            !sinDatos && (
              <span
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-extrabold border shrink-0",
                  tecnico
                    ? "bg-orange-50 border-orange-100 text-orange-700"
                    : "bg-slate-100 border-slate-200/70 text-slate-600",
                )}
              >
                {tecnico ? "1 activo" : "Sin asignar"}
              </span>
            )
          )}
        </div>

        {/* Error de la última carga (el técnico previo, si existe, se mantiene debajo) */}
        {error && !loading && (
          <SeccionError
            mensaje={error}
            onReintentar={onReintentar}
            className="mt-5"
          />
        )}

        {cargandoInicial ? (
          <Skeleton
            role="status"
            aria-busy="true"
            aria-label="Cargando"
            className="my-5 h-36 w-full rounded-xl"
          />
        ) : sinDatos ? null : tecnico ? (
          <div className="my-5">
            {/* Bloque principal del técnico */}
            <div className="border border-slate-200/80 rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="h-11 w-11 rounded-full bg-slate-900 text-white text-sm font-bold flex items-center justify-center shrink-0"
                >
                  {obtenerInicialesTrabajador(tecnico.nombre_completo)}
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-slate-900">
                      {tecnico.nombre_completo}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200/80">
                      {tecnico.rol_etiqueta}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium break-words">
                    Ticket {tecnico.pin} · {tecnico.asunto_ticket}
                  </p>
                </div>
              </div>

              {/* Sin indicador de conexión: el backend aún no informa presencia en tiempo real */}
              <div className="flex items-center justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onAbrirChat?.(tecnico.id_ticket)}
                  disabled={!puedeNavegar}
                  title={puedeNavegar ? undefined : MOTIVO_SIN_DESTINO}
                  aria-label={`Abrir chat del ticket ${tecnico.pin}`}
                  className="inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ff5722] text-white hover:bg-[#e64a19] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#ff5722]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Abrir chat
                </button>
              </div>
            </div>

            {tecnico.visita_insitu && (
              <VisitaInSituBlock visita={tecnico.visita_insitu} />
            )}
          </div>
        ) : (
          !error && (
            <p className="my-6 text-center text-sm font-medium text-slate-400">
              Aún no tienes un técnico asignado. Cuando se asigne uno a tu
              ticket, aparecerá aquí.
            </p>
          )
        )}
      </div>

      {tecnico && (
        <button
          type="button"
          onClick={() => onVerDetalle?.(tecnico.id_ticket)}
          disabled={!puedeNavegar}
          title={puedeNavegar ? undefined : MOTIVO_SIN_DESTINO}
          className="w-full min-h-11 sm:min-h-0 py-2.5 rounded-xl border border-slate-200/80 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          Ver detalle del ticket activo →
        </button>
      )}
    </Card>
  );
};
