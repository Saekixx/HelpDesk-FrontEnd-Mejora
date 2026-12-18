import { useState, useEffect } from "react";
import { Search, Filter, FilterX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FilterDropdownConfig, FilterOption } from "@/types/table";

interface TableFiltersBarProps {
  searchPlaceholder?: string;
  dropdowns?: FilterDropdownConfig[];
  initialValues?: Record<string, any>;
  onApplyFilters: (filters: Record<string, any>) => void;
  onFilterChange?: (
    key: string,
    value: any,
    allFilters: Record<string, any>,
  ) => void;
  onResetFilters?: () => void;
  multiRow?: boolean;
}

const EMPTY_INITIAL_VALUES: Record<string, any> = {};

const areFiltersEqual = (
  a: Record<string, any>,
  b: Record<string, any>,
): boolean => {
  if (a === b) return true;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) => a[key] === b[key]);
};

export const TableFiltersBar = ({
  searchPlaceholder = "Buscar...",
  dropdowns = [],
  initialValues = EMPTY_INITIAL_VALUES,
  onApplyFilters,
  onFilterChange,
  onResetFilters,
  multiRow = false,
}: TableFiltersBarProps) => {
  const [filterValues, setFilterValues] =
    useState<Record<string, any>>(initialValues);

  useEffect(() => {
    setFilterValues((prev) =>
      areFiltersEqual(prev, initialValues) ? prev : initialValues,
    );
  }, [initialValues]);

  const handleInputChange = (key: string, value: any) => {
    const updated = { ...filterValues, [key]: value };

    // Limpieza en cascada: al cambiar un padre se descartan las selecciones
    // dependientes para no enviar combinaciones obsoletas al backend.
    const dependentKeys = dropdowns.find(
      (dropdown) => dropdown.key === key,
    )?.clearOnChange;
    dependentKeys?.forEach((dependentKey) => {
      if (dependentKey !== key) delete updated[dependentKey];
    });

    setFilterValues(updated);

    if (onFilterChange) {
      onFilterChange(key, value, updated);
    }
  };

  const handleApply = () => {
    onApplyFilters(filterValues);
  };

  const handleReset = () => {
    setFilterValues({});
    if (onResetFilters) onResetFilters();
  };

  const getOptValue = (opt: FilterOption, dropdown: FilterDropdownConfig) => {
    if (dropdown.valueKey) return opt[dropdown.valueKey];
    if (opt.value !== undefined) return opt.value;
    if (opt.id !== undefined) return opt.id;
    return "";
  };

  const getOptLabel = (opt: FilterOption, dropdown: FilterDropdownConfig) => {
    if (dropdown.labelKey) return opt[dropdown.labelKey];
    if (opt.label !== undefined) return opt.label;
    if (opt.nombre !== undefined) return opt.nombre;
    return String(getOptValue(opt, dropdown));
  };

  const getFilterPrefix = (dropdown: FilterDropdownConfig) => {
    if (dropdown.label) return dropdown.label;
    if (dropdown.placeholder.includes(":")) {
      return dropdown.placeholder.split(":")[0].trim();
    }
    return dropdown.placeholder
      .replace(/^(Todos los|Todas las|Todos|Todas)\s+/i, "")
      .trim();
  };

  const renderSelectValue = (dropdown: FilterDropdownConfig) => {
    const currentValue = filterValues[dropdown.key];
    const prefix = getFilterPrefix(dropdown);

    if (
      currentValue === undefined ||
      currentValue === "all" ||
      currentValue === ""
    ) {
      return (
        <span className="truncate">
          <strong className="font-extrabold text-slate-900">{prefix}:</strong>{" "}
          <span className="text-slate-900 font-bold">Todos</span>
        </span>
      );
    }

    const selectedOpt = dropdown.options.find(
      (opt) => String(getOptValue(opt, dropdown)) === String(currentValue),
    );

    const selectedLabel = selectedOpt
      ? getOptLabel(selectedOpt, dropdown)
      : "Todos";

    return (
      <span className="truncate">
        <strong className="font-extrabold text-slate-900">{prefix}:</strong>{" "}
        <span className="text-slate-900 font-bold">{selectedLabel}</span>
      </span>
    );
  };

  return (
    <Card className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3 mb-4">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder={searchPlaceholder}
            value={filterValues.search || ""}
            onChange={(e) => handleInputChange("search", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
            className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-[#ff5722] rounded-xl text-xs h-11 sm:h-10"
          />
        </div>

        {!multiRow && dropdowns.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {dropdowns.map((dropdown) => (
              <Select
                key={dropdown.key}
                value={String(filterValues[dropdown.key] ?? "all")}
                onValueChange={(val) => handleInputChange(dropdown.key, val)}
              >
                <SelectTrigger className="w-full sm:w-auto sm:min-w-[150px] min-w-0 bg-slate-50/50 border-slate-200 rounded-xl text-xs h-11 sm:h-10 px-3">
                  <SelectValue>{renderSelectValue(dropdown)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    value="all"
                    className="text-xs font-semibold text-slate-700"
                  >
                    {getFilterPrefix(dropdown)}: Todos
                  </SelectItem>
                  {dropdown.options.map((opt, idx) => {
                    const optVal = getOptValue(opt, dropdown);
                    const optLabel = getOptLabel(opt, dropdown);
                    return (
                      <SelectItem
                        key={String(optVal) + idx}
                        value={String(optVal)}
                        className="text-xs font-medium"
                      >
                        {optLabel}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <Button
            onClick={handleApply}
            className="flex-1 sm:flex-none justify-center bg-[#ff5722] hover:bg-[#f4511e] text-white font-bold text-xs h-11 sm:h-10 px-5 rounded-xl shadow-sm cursor-pointer"
          >
            <Filter className="mr-1.5 h-3.5 w-3.5" />
            Filtrar
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={handleReset}
            title="Limpiar Filtros"
            className="h-11 w-11 sm:h-10 sm:w-10 shrink-0 border-slate-200 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <FilterX className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {multiRow && dropdowns.length > 0 && (
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 pt-1">
          {dropdowns.map((dropdown) => (
            <Select
              key={dropdown.key}
              value={String(filterValues[dropdown.key] ?? "all")}
              onValueChange={(val) => handleInputChange(dropdown.key, val)}
            >
              <SelectTrigger className="w-full min-w-0 bg-slate-50/50 border-slate-200 rounded-xl text-xs h-11 sm:h-10 px-3">
                <SelectValue>{renderSelectValue(dropdown)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  value="all"
                  className="text-xs font-semibold text-slate-700"
                >
                  {getFilterPrefix(dropdown)}: Todos
                </SelectItem>
                {dropdown.options.map((opt, idx) => {
                  const optVal = getOptValue(opt, dropdown);
                  const optLabel = getOptLabel(opt, dropdown);
                  return (
                    <SelectItem
                      key={String(optVal) + idx}
                      value={String(optVal)}
                      className="text-xs font-medium"
                    >
                      {optLabel}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          ))}
        </div>
      )}
    </Card>
  );
};
