/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { getHardwareOptions } from "@/services/hardware/hardware.service";
import type { HardwareOptionItem } from "@/types/hardware/hardware.types";

interface HardwareStockSelectProps {
  /** Tipo de componente seleccionado; la búsqueda solo devuelve piezas de ese tipo. */
  tipoComponente: string;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const formatHardwareOption = (item: HardwareOptionItem) =>
  `${item.marca_modelo} · SN: ${item.numero_serie}`;

/**
 * Search select de componentes de hardware disponibles en stock.
 * Consulta GET /hardware/options con estado=DISPONIBLE, tipo_componente y
 * search (con debounce), y además filtra localmente por marca/modelo/serie.
 */
export function HardwareStockSelect({
  tipoComponente,
  value,
  onValueChange,
  disabled = false,
  placeholder = "Seleccionar componente disponible",
}: HardwareStockSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState<HardwareOptionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOption, setSelectedOption] =
    useState<HardwareOptionItem | null>(null);

  const isDisabled = disabled || !tipoComponente;
  const selectedFromOptions = options.find(
    (item) => String(item.id_hardware) === value,
  );
  const activeSelectedOption =
    selectedFromOptions ??
    (selectedOption && String(selectedOption.id_hardware) === value
      ? selectedOption
      : null);
  const selectedLabel = activeSelectedOption
    ? formatHardwareOption(activeSelectedOption)
    : "";

  // Debounce del texto de búsqueda antes de consultar el endpoint.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!tipoComponente) {
      setOptions([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    getHardwareOptions({
      estado: "DISPONIBLE",
      tipo_componente: tipoComponente,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    })
      .then((data) => {
        if (!cancelled) {
          setOptions(Array.isArray(data) ? data : []);
        }
      })
      .catch((error) => {
        console.error("Error al cargar componentes disponibles", error);
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tipoComponente, debouncedSearch]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isDisabled) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearch("");
      setDebouncedSearch("");
    }
  };

  const handleSelect = (item: HardwareOptionItem) => {
    setSelectedOption(item);
    onValueChange(String(item.id_hardware));
    setOpen(false);
    setSearch("");
    setDebouncedSearch("");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        nativeButton={false}
        render={<div />}
        role="combobox"
        aria-expanded={open}
        aria-disabled={isDisabled}
        tabIndex={isDisabled ? -1 : 0}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          isDisabled
            ? "cursor-not-allowed opacity-60"
            : "cursor-pointer hover:border-slate-300",
        )}
      >
        <span
          className={cn(
            "flex-1 truncate text-left",
            selectedLabel ? "font-medium text-slate-800" : "text-slate-400",
          )}
        >
          {selectedLabel ||
            (isLoading
              ? "Buscando componentes..."
              : isDisabled
                ? "Selecciona primero el tipo de componente"
                : placeholder)}
        </span>
        {isLoading && !isDisabled ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-400" />
        ) : (
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        )}
      </PopoverTrigger>

      <PopoverContent
        className="p-0"
        align="start"
        sideOffset={4}
        finalFocus={false}
      >
        <Command>
          <CommandInput
            placeholder="Buscar por marca, modelo o serie..."
            value={search}
            onValueChange={setSearch}
            className="text-xs"
          />
          <CommandList>
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-5 text-xs text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Buscando componentes disponibles...
              </div>
            ) : (
              <>
                <CommandEmpty className="py-4 text-xs text-slate-400">
                  No se encontraron componentes disponibles de este tipo.
                </CommandEmpty>
                <CommandGroup>
                  {options.map((item) => {
                    const itemLabel = formatHardwareOption(item);
                    const isSelected =
                      String(item.id_hardware) === value;
                    return (
                      <CommandItem
                        key={item.id_hardware}
                        value={`${itemLabel} ${item.tipo_componente}`}
                        onSelect={() => handleSelect(item)}
                        className="text-xs cursor-pointer"
                      >
                        <Check
                          className={cn(
                            "h-3.5 w-3.5 shrink-0 text-[#ff5722]",
                            isSelected ? "opacity-100" : "opacity-0",
                          )}
                        />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-semibold text-slate-800">
                            {item.marca_modelo}
                          </span>
                          <span className="truncate font-mono text-[11px] text-slate-400">
                            SN: {item.numero_serie}
                          </span>
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
