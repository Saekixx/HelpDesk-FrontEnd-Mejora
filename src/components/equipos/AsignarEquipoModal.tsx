import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  UserCheck,
  Monitor,
  Building2,
  Search,
  Check,
  Loader2,
  X,
} from "lucide-react";
import { useCatalogOptions } from "@/shared/hooks/useCatalogOptions";
import { EquipoBackendItem } from "@/types/equipo/equipo.type";
import { AssignEquipoDTO } from "@/types/equipo/equipo.requets.type";

interface AsignarEquipoModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipo: EquipoBackendItem | null;
  isSubmitting?: boolean;
  onConfirm: (equipoId: number, data: AssignEquipoDTO) => Promise<void> | void;
}

export function AsignarEquipoModal({
  isOpen,
  onClose,
  equipo,
  isSubmitting = false,
  onConfirm,
}: AsignarEquipoModalProps) {
  const { trabajadores, setSelectedClienteId, setSelectedSucursalId, loading } =
    useCatalogOptions();

  const [selectedTrabajadorId, setSelectedTrabajadorId] = useState<
    number | null
  >(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [observaciones, setObservaciones] = useState("");

  // Filtrar trabajadores por el cliente y sucursal que ya trae el equipo
  useEffect(() => {
    if (isOpen && equipo) {
      setSelectedClienteId(equipo.id_cliente ?? null);
      setSelectedSucursalId(equipo.id_sucursal ?? null);
      setSelectedTrabajadorId(null);
      setSearchTerm("");
      setIsDropdownOpen(false);
      setObservaciones("");
    } else if (!isOpen) {
      setSelectedClienteId(null);
      setSelectedSucursalId(null);
    }
  }, [isOpen, equipo, setSelectedClienteId, setSelectedSucursalId]);

  const filteredTrabajadores = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return trabajadores;
    return trabajadores.filter((t) => t.label.toLowerCase().includes(query));
  }, [trabajadores, searchTerm]);

  const selectedTrabajadorOption = useMemo(
    () => trabajadores.find((t) => t.value === selectedTrabajadorId) ?? null,
    [trabajadores, selectedTrabajadorId],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipo || !selectedTrabajadorId) return;

    await onConfirm(equipo.id_equipo, {
      id_trabajador: selectedTrabajadorId,
      observaciones: observaciones.trim() || undefined,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px] p-0 gap-0 overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-xl">
        {/* Cabecera */}
        <DialogHeader className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5 text-emerald-600" />
            </div>
            <div className="text-left space-y-0.5">
              <DialogTitle className="text-base font-bold text-slate-900">
                Asignar Equipo a Trabajador
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Selecciona un trabajador activo de la sede para entregarle el
                equipo en custodia.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Resumen del equipo seleccionado */}
          {equipo && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Monitor className="h-4 w-4 text-[#ff5722] shrink-0" />
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {equipo.nombre_equipo}
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-semibold bg-white text-slate-600 border-slate-200 shrink-0"
                >
                  {equipo.num_serie}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                <span>
                  {equipo.marca} ({equipo.tipo})
                </span>
                {(equipo.cliente?.nombre_principal ||
                  equipo.sucursal?.nombre_sucursal) && (
                  <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                    <Building2 className="h-3 w-3 text-slate-400" />
                    {[
                      equipo.cliente?.nombre_principal,
                      equipo.sucursal?.nombre_sucursal,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Select Search de Trabajadores (filtrado por cliente y sucursal del equipo) */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-700">
              Trabajador Responsable <span className="text-rose-500">*</span>
            </Label>

            <div className="relative">
              <div className="relative flex items-center">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
                <Input
                  type="text"
                  placeholder={
                    loading.trabajadores
                      ? "Cargando trabajadores de la sucursal..."
                      : "Buscar trabajador por nombre..."
                  }
                  value={
                    selectedTrabajadorOption && !isDropdownOpen
                      ? selectedTrabajadorOption.label
                      : searchTerm
                  }
                  disabled={loading.trabajadores || isSubmitting}
                  onFocus={() => {
                    setIsDropdownOpen(true);
                    if (selectedTrabajadorOption) {
                      setSearchTerm("");
                    }
                  }}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsDropdownOpen(true);
                    if (selectedTrabajadorId) {
                      setSelectedTrabajadorId(null);
                    }
                  }}
                  className="pl-9 pr-9 h-10 text-xs rounded-xl border-slate-200 focus-visible:ring-[#ff5722]"
                />
                {(selectedTrabajadorId || searchTerm) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTrabajadorId(null);
                      setSearchTerm("");
                      setIsDropdownOpen(true);
                    }}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    title="Limpiar selección"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {isDropdownOpen && (
                <div className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-lg max-h-48 overflow-y-auto z-50">
                  {loading.trabajadores ? (
                    <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-500">
                      <Loader2 className="h-4 w-4 animate-spin text-[#ff5722]" />
                      <span>Cargando trabajadores...</span>
                    </div>
                  ) : filteredTrabajadores.length === 0 ? (
                    <div className="py-4 px-3 text-center text-xs text-slate-400">
                      No se encontraron trabajadores disponibles en esta
                      sucursal.
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100 py-1">
                      {filteredTrabajadores.map((trab) => {
                        const isSelected = trab.value === selectedTrabajadorId;
                        return (
                          <li key={trab.value}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTrabajadorId(trab.value);
                                setSearchTerm(trab.label);
                                setIsDropdownOpen(false);
                              }}
                              className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? "bg-orange-50/80 text-[#ff5722] font-bold"
                                  : "text-slate-700 hover:bg-slate-50 font-medium"
                              }`}
                            >
                              <span className="truncate">{trab.label}</span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-[#ff5722] shrink-0" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Observaciones */}
          <div className="space-y-1.5">
            <Label
              htmlFor="observaciones-asignacion"
              className="text-xs font-bold text-slate-700"
            >
              Observaciones de entrega{" "}
              <span className="text-slate-400 font-normal">(Opcional)</span>
            </Label>
            <Textarea
              id="observaciones-asignacion"
              rows={3}
              placeholder="Ej. Entrega de equipo por ingreso al área..."
              value={observaciones}
              disabled={isSubmitting}
              onChange={(e) => setObservaciones(e.target.value)}
              className="text-xs rounded-xl border-slate-200 resize-none focus-visible:ring-[#ff5722]"
            />
          </div>

          {/* Pie del modal */}
          <DialogFooter className="flex flex-col sm:flex-row items-center gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={onClose}
              className="w-full sm:flex-1 h-10 text-xs font-bold text-slate-700 border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!selectedTrabajadorId || isSubmitting}
              className="w-full sm:flex-1 h-10 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Asignando...
                </>
              ) : (
                "Confirmar Asignación"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
