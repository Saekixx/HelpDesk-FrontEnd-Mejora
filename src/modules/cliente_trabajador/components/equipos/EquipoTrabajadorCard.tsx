import { FileText, Laptop, Monitor, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { EquipoTableItem } from "@/types/equipo/equipo.type";

interface EquipoTrabajadorCardProps {
  item: EquipoTableItem;
  onViewDetail: (item: EquipoTableItem) => void;
}

const getEquipoIcon = (tag: string) => {
  if (tag.startsWith("LAP"))
    return <Laptop className="h-4 w-4 text-blue-500 shrink-0" />;
  if (tag.startsWith("EQ-CSCO") || tag.startsWith("EQ-FRT"))
    return <Server className="h-4 w-4 text-amber-500 shrink-0" />;
  return <Monitor className="h-4 w-4 text-orange-500 shrink-0" />;
};

const getEstadoBadgeStyle = (estado: EquipoTableItem["estado"]) => {
  switch (estado) {
    case "Activo":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "En Almacén":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "En Mantenimiento":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Baja":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
};

const getDotColor = (estado: EquipoTableItem["estado"]) => {
  switch (estado) {
    case "Activo":
      return "bg-emerald-500";
    case "En Almacén":
      return "bg-slate-400";
    case "En Mantenimiento":
      return "bg-amber-500";
    case "Baja":
      return "bg-red-500";
    default:
      return "bg-slate-400";
  }
};

/**
 * Tarjeta apilable para el listado de equipos del trabajador en pantallas
 * pequeñas. Mantiene la acción de solo lectura "Ver hoja de vida".
 */
export const EquipoTrabajadorCard = ({
  item,
  onViewDetail,
}: EquipoTrabajadorCardProps) => (
  <article className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-3 shadow-2xs min-w-0">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-2 rounded-xl bg-slate-100 border border-slate-200/60 shrink-0">
          {getEquipoIcon(item.tag)}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-slate-900 text-sm leading-tight break-words">
            {item.tag}
          </p>
          <p className="text-[11px] text-slate-500 font-medium break-words">
            {item.modelo_equipo}
          </p>
        </div>
      </div>
      <Badge
        variant="outline"
        className={`font-bold text-[10px] uppercase px-2.5 py-1 shrink-0 flex items-center gap-1.5 ${getEstadoBadgeStyle(
          item.estado,
        )}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${getDotColor(item.estado)}`}
        />
        {item.estado}
      </Badge>
    </div>

    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Asignado a
      </p>
      <p
        className={`text-xs font-bold leading-tight mt-0.5 break-words ${
          item.is_assigned ? "text-slate-900" : "text-slate-400 italic"
        }`}
      >
        {item.asignado_a}
      </p>
      <p className="text-[11px] text-slate-500 font-medium mt-0.5 break-words">
        {item.detalles_asignacion}
      </p>
    </div>

    <Button
      type="button"
      variant="outline"
      onClick={() => onViewDetail(item)}
      className="w-full min-h-11 rounded-xl text-xs font-bold text-slate-700 border-slate-200 cursor-pointer"
    >
      <FileText className="h-4 w-4 mr-1.5 text-slate-500" />
      Ver hoja de vida
    </Button>
  </article>
);
