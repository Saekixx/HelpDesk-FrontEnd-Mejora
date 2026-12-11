import { Clock, Headset, MessageCircle, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type {
  TecnicoAsignadoInfo,
  VisitaInSituInfo,
} from "../../types/dashboard/trabajadorDashboard.types";
import { obtenerInicialesTrabajador } from "../../utils/trabajadorDashboard.helpers";

interface TuTecnicoAsignadoCardProps {
  tecnico: TecnicoAsignadoInfo | null; // null cuando aún no hay técnico asignado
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

export const TuTecnicoAsignadoCard = ({
  tecnico,
  onAbrirChat,
  onVerDetalle,
  className,
}: TuTecnicoAsignadoCardProps) => {
  return (
    <Card
      className={cn(
        "bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Headset className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
                Tu técnico asignado
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Quién atiende tu caso ahora
              </p>
            </div>
          </div>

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
        </div>

        {tecnico ? (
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
                  <p className="text-xs text-slate-500 font-medium">
                    Ticket {tecnico.pin} · {tecnico.asunto_ticket}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-2 w-2 rounded-full inline-block",
                      tecnico.en_linea ? "bg-emerald-500" : "bg-slate-300",
                    )}
                  />
                  {tecnico.en_linea ? "En línea" : "Desconectado"}
                </span>
                <button
                  type="button"
                  onClick={() => onAbrirChat?.(tecnico.id_ticket)}
                  aria-label={`Abrir chat del ticket ${tecnico.pin}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ff5722] text-white hover:bg-[#e64a19] transition-colors cursor-pointer"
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
          <p className="my-6 text-center text-sm font-medium text-slate-400">
            Aún no tienes un técnico asignado. Cuando se asigne uno a tu ticket,
            aparecerá aquí.
          </p>
        )}
      </div>

      {tecnico && (
        <button
          type="button"
          onClick={() => onVerDetalle?.(tecnico.id_ticket)}
          className="w-full py-2.5 rounded-xl border border-slate-200/80 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Ver detalle del ticket activo →
        </button>
      )}
    </Card>
  );
};
