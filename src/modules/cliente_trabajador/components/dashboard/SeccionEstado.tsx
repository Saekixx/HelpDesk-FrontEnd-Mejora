import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface SeccionErrorProps {
  mensaje: string;
  onReintentar?: () => void;
  className?: string;
}

/** Aviso de error de una sección del dashboard, con acción opcional de reintento. */
export const SeccionError = ({
  mensaje,
  onReintentar,
  className,
}: SeccionErrorProps) => (
  <div
    role="alert"
    className={cn(
      "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-red-200 bg-red-50/60 px-4 py-3",
      className,
    )}
  >
    <div className="flex items-start gap-2.5 min-w-0">
      <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
      <p className="text-sm font-medium text-red-800">{mensaje}</p>
    </div>
    {onReintentar && (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onReintentar}
        className="min-h-11 sm:min-h-0 font-semibold cursor-pointer shrink-0 self-start sm:self-auto"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        Reintentar
      </Button>
    )}
  </div>
);

interface SkeletonFilasProps {
  cantidad?: number;
  alto?: string; // Clase Tailwind de alto de cada fila (Ej: "h-24")
  className?: string;
}

/** Placeholder de una lista de tarjetas mientras carga la primera respuesta. */
export const SkeletonFilas = ({
  cantidad = 3,
  alto = "h-24",
  className,
}: SkeletonFilasProps) => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Cargando"
    className={cn("space-y-3", className)}
  >
    {Array.from({ length: cantidad }, (_, indice) => (
      <Skeleton key={indice} className={cn("w-full rounded-xl", alto)} />
    ))}
  </div>
);

/** Placeholder de un badge/conteo de cabecera (evita saltos de diseño al cargar). */
export const SkeletonBadge = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-7 w-24 rounded-full", className)} />
);
