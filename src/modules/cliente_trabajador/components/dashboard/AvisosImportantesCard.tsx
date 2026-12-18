import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { AvisoImportanteItem } from "../../types/dashboard/trabajadorDashboard.types";
import {
  esIdTicketValido,
  obtenerConfigEstadoTicketTrabajador,
} from "../../utils/trabajadorDashboard.helpers";
import { SeccionError, SkeletonBadge, SkeletonFilas } from "./SeccionEstado";

interface AvisosImportantesCardProps {
  avisos: AvisoImportanteItem[];
  loading?: boolean; // Carga inicial (sin datos previos): muestra el skeleton
  error?: string | null; // Error de la última carga; los avisos previos se conservan
  onReintentar?: () => void;
  onSelectAviso?: (idTicket: number) => void;
  className?: string;
}

interface AvisoRowProps {
  aviso: AvisoImportanteItem;
  onSelectAviso?: (idTicket: number) => void;
}

// Sub-tarjeta de un aviso, tintada con los colores del estado del ticket
const AvisoRow = ({ aviso, onSelectAviso }: AvisoRowProps) => {
  const config = obtenerConfigEstadoTicketTrabajador(aviso.estado);
  const claseAccion = cn("text-xs font-extrabold", config.texto);
  // Sin un ticket válido no hay detalle al que navegar: la acción se muestra como texto inerte
  const puedeNavegar =
    onSelectAviso !== undefined && esIdTicketValido(aviso.id_ticket);

  return (
    <article
      className={cn(
        "rounded-xl border p-4 space-y-2",
        config.fondo,
        config.borde,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <h3 className="text-sm font-bold text-slate-900 leading-snug break-words min-w-0">
          {aviso.titulo}
        </h3>
        <span
          className={cn(
            "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border bg-white shrink-0",
            config.texto,
            config.borde,
          )}
        >
          {config.etiqueta}
        </span>
      </div>

      <p className="text-xs text-slate-600 font-medium">
        PIN {aviso.pin} · {aviso.subtitulo_ticket}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
        <span className="text-slate-500 font-medium break-words">
          Soporte:{" "}
          <span className="font-semibold text-slate-700">
            {aviso.soporte_nombre}
          </span>
        </span>
        {puedeNavegar ? (
          <button
            type="button"
            onClick={() => onSelectAviso(aviso.id_ticket)}
            className={cn(
              claseAccion,
              "min-h-11 sm:min-h-0 px-0 hover:underline cursor-pointer",
            )}
          >
            {aviso.accion_texto}
          </button>
        ) : (
          <span className={claseAccion}>{aviso.accion_texto}</span>
        )}
      </div>
    </article>
  );
};

export const AvisosImportantesCard = ({
  avisos,
  loading = false,
  error = null,
  onReintentar,
  onSelectAviso,
  className,
}: AvisosImportantesCardProps) => {
  // Sin avisos y con error no hay datos fiables: no se muestra el badge ni "sin avisos"
  const sinDatosFiables = loading || (!!error && avisos.length === 0);

  return (
    <Card
      className={cn(
        "bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between min-w-0",
        className,
      )}
    >
      <div>
        {/* Cabecera del componente */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Bell className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 tracking-tight break-words">
                Avisos importantes
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Novedades de tus tickets
              </p>
            </div>
          </div>

          {loading ? (
            <SkeletonBadge className="shrink-0" />
          ) : (
            !sinDatosFiables &&
            avisos.length > 0 && (
              <span className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-full text-xs font-extrabold shrink-0">
                Requieren tu atención
              </span>
            )
          )}
        </div>

        {/* Error de la última carga (los avisos previos, si existen, se mantienen debajo) */}
        {error && !loading && (
          <SeccionError
            mensaje={error}
            onReintentar={onReintentar}
            className="mt-5"
          />
        )}

        {/* Listado de avisos */}
        {loading ? (
          <SkeletonFilas cantidad={2} alto="h-28" className="mt-5" />
        ) : avisos.length === 0 ? (
          !error && (
            <p className="my-6 text-center text-sm font-medium text-slate-400">
              No tienes avisos pendientes.
            </p>
          )
        ) : (
          <ul className="mt-5 space-y-3">
            {avisos.map((aviso) => (
              <li key={aviso.id_aviso}>
                <AvisoRow aviso={aviso} onSelectAviso={onSelectAviso} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
