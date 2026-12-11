import { ExternalLink, MapPin, Phone, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { SedeMapaItem } from "../../types/dashboard/insituDashboard.types";
import { obtenerUrlMapaSucursal } from "../../utils/insituDashboard.helpers";

interface SedesMapaCardProps {
  sedes: SedeMapaItem[];
  zona: string;
  onVerMapa?: (sede: SedeMapaItem) => void;
  onVerCronograma?: () => void;
  className?: string;
}

const pluralizar = (cantidad: number, singular: string, plural: string) =>
  `${cantidad} ${cantidad === 1 ? singular : plural}`;

// Sub-tarjeta limpia de una sede a visitar hoy
const SedeRow = ({
  sede,
  onVerMapa,
}: {
  sede: SedeMapaItem;
  onVerMapa?: (sede: SedeMapaItem) => void;
}) => (
  <article className="border border-slate-200/80 rounded-xl p-4 space-y-2.5">
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-bold text-slate-700">
        {sede.franja_horaria}
      </span>
      <span className="bg-orange-50 border border-orange-100 text-orange-700 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap">
        {pluralizar(sede.visitas_count, "visita", "visitas")}
      </span>
    </div>

    <div>
      <h3 className="text-sm font-bold text-slate-900 leading-snug">
        {sede.nombre_sucursal} — {sede.cliente_nombre}
      </h3>
      <p className="text-xs font-medium text-slate-500 mt-0.5">
        {sede.direccion} ({sede.zona_nombre})
      </p>
    </div>

    <div className="space-y-1 text-xs font-medium text-slate-500">
      <p className="flex items-start gap-1.5">
        <Ticket
          className="h-3.5 w-3.5 shrink-0 mt-px text-slate-400"
          aria-hidden="true"
        />
        <span>Tickets: {sede.tickets_pins.join(", ")}</span>
      </p>
      <p className="flex items-start gap-1.5">
        <Phone
          className="h-3.5 w-3.5 shrink-0 mt-px text-slate-400"
          aria-hidden="true"
        />
        <span>
          Encargado: {sede.encargado} · {sede.telefono}
        </span>
      </p>
    </div>

    {/* Abre la ubicación de la sede en el mapa (pestaña nueva) */}
    <a
      href={obtenerUrlMapaSucursal(sede.latitud, sede.longitud)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onVerMapa?.(sede)}
      aria-label={`Ver ${sede.nombre_sucursal} en el mapa`}
      className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline underline-offset-4"
    >
      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
      Ver en mapa
      <ExternalLink className="h-3 w-3" aria-hidden="true" />
    </a>
  </article>
);

export const SedesMapaCard = ({
  sedes,
  zona,
  onVerMapa,
  onVerCronograma,
  className,
}: SedesMapaCardProps) => {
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
              <MapPin className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Sedes de hoy en mapa
            </h2>
          </div>

          <span className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-extrabold shrink-0">
            {pluralizar(sedes.length, "sede", "sedes")} · {zona}
          </span>
        </div>

        {/* Listado de sedes */}
        {sedes.length === 0 ? (
          <p className="my-6 text-center text-sm font-medium text-slate-400">
            No tienes sedes asignadas para hoy.
          </p>
        ) : (
          <ul className="mt-5 space-y-3">
            {sedes.map((sede) => (
              <li key={sede.id_sucursal}>
                <SedeRow sede={sede} onVerMapa={onVerMapa} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => onVerCronograma?.()}
        className="mt-5 w-full font-semibold cursor-pointer"
      >
        Ver cronograma completo →
      </Button>
    </Card>
  );
};
