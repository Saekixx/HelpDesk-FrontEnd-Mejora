import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { ColumnDef } from "@/types/table";
import { Inbox } from "lucide-react";

// Definimos las propiedades que recibirá el componente DataTableContainer
interface DataTableContainerProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyExtractor: (item: T) => string | number;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
  /**
   * Render opcional para pantallas pequeñas (< md). Si se envía, la tabla se
   * conserva en desktop y en mobile se muestran tarjetas apiladas con este
   * render (evita scroll horizontal en listados operativos).
   */
  renderMobileItem?: (item: T) => ReactNode;
}

// Componente DataTableContainer para mostrar tablas con datos, carga y mensaje vacío
export function DataTableContainer<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  emptyMessage = "No se encontraron registros.",
  className,
  renderMobileItem,
}: DataTableContainerProps<T>) {
  return (
    <Card
      className={cn(
        "bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between",
        className,
      )}
    >
      {renderMobileItem && (
        <div className="md:hidden">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse rounded-xl border border-slate-100 p-4 space-y-3"
                >
                  <div className="h-4 bg-slate-100 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-9 bg-slate-100 rounded-xl w-full" />
                </div>
              ))}
            </div>
          ) : data.length > 0 ? (
            <div className="space-y-3">
              {data.map((item) => (
                <div key={keyExtractor(item)} className="min-w-0">
                  {renderMobileItem(item)}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <Inbox className="h-8 w-8 text-slate-300" />
              <p className="text-xs font-semibold text-slate-400">
                {emptyMessage}
              </p>
            </div>
          )}
        </div>
      )}

      <div className={cn(renderMobileItem && "hidden md:block")}>
        <Table>
          <TableHeader className="bg-slate-50/80 border-b border-slate-200/80">
            <TableRow className="hover:bg-transparent border-none">
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "text-[11px] font-extrabold text-slate-500 uppercase tracking-wider h-11 px-4",
                    col.className,
                  )}
                >
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx} className="animate-pulse border-slate-100">
                  {columns.map((col) => (
                    <TableCell key={col.key} className="py-4 px-4">
                      <div className="h-4 bg-slate-100 rounded w-2/3" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length > 0 ? (
              data.map((item) => (
                <TableRow
                  key={keyExtractor(item)}
                  className="hover:bg-slate-50/60 transition-colors border-slate-100"
                >
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={cn(
                        "text-xs py-3.5 px-4 text-slate-700",
                        col.className,
                      )}
                    >
                      {col.render ? col.render(item) : (item as any)[col.key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-36 text-center text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Inbox className="h-8 w-8 text-slate-300" />
                    <p className="text-xs font-semibold">{emptyMessage}</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
