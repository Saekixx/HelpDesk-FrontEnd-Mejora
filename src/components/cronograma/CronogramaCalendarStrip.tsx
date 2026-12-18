import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type CalendarViewMode = "Semana" | "Mes" | "Día" | "Agenda";

interface CronogramaCalendarStripProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  viewMode?: CalendarViewMode;
  onViewModeChange?: (mode: CalendarViewMode) => void;
  /** Si es false, no se resalta ningún día porque no hay filtro de fecha activo. */
  dateFilterActive?: boolean;
  /** Quita el filtro de fecha y vuelve a mostrar todas las citas. */
  onClearDateFilter?: () => void;
}

const getMondayOfWeek = (date: Date) => {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(copy.getFullYear(), copy.getMonth(), diff);
};

const getMonthGridDays = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const totalCells = Math.ceil((startOffset + lastDay.getDate()) / 7) * 7;

  return Array.from({ length: totalCells }).map((_, idx) => {
    const dayNumber = idx - startOffset + 1;
    return new Date(year, month, dayNumber);
  });
};

export const CronogramaCalendarStrip = ({
  selectedDate,
  onSelectDate,
  viewMode: controlledViewMode,
  onViewModeChange,
  dateFilterActive = false,
  onClearDateFilter,
}: CronogramaCalendarStripProps) => {
  const [internalView, setInternalView] = useState<CalendarViewMode>("Semana");
  const viewMode = controlledViewMode ?? internalView;

  const setViewMode = (mode: CalendarViewMode) => {
    if (!controlledViewMode) {
      setInternalView(mode);
    }
    onViewModeChange?.(mode);
  };

  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() =>
    getMondayOfWeek(selectedDate),
  );
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  useEffect(() => {
    // El calendario solo sincroniza su semana/mes visible con la fecha
    // seleccionada; no dispara consultas ni filtros.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentWeekStart(getMondayOfWeek(selectedDate));
    setCurrentMonthDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
  }, [selectedDate]);

  const weekDays = Array.from({ length: 7 }).map(
    (_, index) =>
      new Date(
        currentWeekStart.getFullYear(),
        currentWeekStart.getMonth(),
        currentWeekStart.getDate() + index,
      ),
  );

  const monthDays = getMonthGridDays(
    currentMonthDate.getFullYear(),
    currentMonthDate.getMonth(),
  );

  const handlePrev = () => {
    if (viewMode === "Mes") {
      setCurrentMonthDate(
        new Date(
          currentMonthDate.getFullYear(),
          currentMonthDate.getMonth() - 1,
          1,
        ),
      );
      return;
    }

    if (viewMode === "Día") {
      const prevDay = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate() - 1,
      );
      onSelectDate(prevDay);
      return;
    }

    const prevWeek = new Date(
      currentWeekStart.getFullYear(),
      currentWeekStart.getMonth(),
      currentWeekStart.getDate() - 7,
    );
    setCurrentWeekStart(prevWeek);
  };

  const handleNext = () => {
    if (viewMode === "Mes") {
      setCurrentMonthDate(
        new Date(
          currentMonthDate.getFullYear(),
          currentMonthDate.getMonth() + 1,
          1,
        ),
      );
      return;
    }

    if (viewMode === "Día") {
      const nextDay = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate() + 1,
      );
      onSelectDate(nextDay);
      return;
    }

    const nextWeek = new Date(
      currentWeekStart.getFullYear(),
      currentWeekStart.getMonth(),
      currentWeekStart.getDate() + 7,
    );
    setCurrentWeekStart(nextWeek);
  };

  const handleToday = () => {
    const today = new Date();
    const cleanToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    setCurrentWeekStart(getMondayOfWeek(cleanToday));
    setCurrentMonthDate(
      new Date(cleanToday.getFullYear(), cleanToday.getMonth(), 1),
    );
    onSelectDate(cleanToday);
  };

  const headerLabel =
    viewMode === "Mes"
      ? currentMonthDate
          .toLocaleDateString("es-ES", { month: "long", year: "numeric" })
          .toUpperCase()
      : viewMode === "Día"
        ? selectedDate.toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : currentWeekStart
            .toLocaleDateString("es-ES", { month: "short", year: "numeric" })
            .toUpperCase();

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const todayClean = new Date();

  return (
    <Card className="rounded-2xl border-slate-200/80 shadow-xs">
      <CardContent className="p-3 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="min-h-11 sm:h-9 px-3 text-xs font-bold text-slate-700 rounded-xl cursor-pointer"
            >
              Hoy
            </Button>

            {dateFilterActive && onClearDateFilter && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClearDateFilter}
                className="min-h-11 sm:h-9 px-3 text-xs font-bold text-[#ff5722] bg-orange-50 border-orange-200 hover:bg-orange-100 rounded-xl cursor-pointer"
              >
                Todas las fechas
              </Button>
            )}

            {viewMode !== "Agenda" && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl max-w-full min-w-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handlePrev}
                  className="h-11 w-11 sm:h-7 sm:w-7 rounded-lg text-slate-600 hover:bg-white cursor-pointer shrink-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-bold text-slate-800 px-1 sm:px-2 truncate min-w-0">
                  {headerLabel}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleNext}
                  className="h-11 w-11 sm:h-7 sm:w-7 rounded-lg text-slate-600 hover:bg-white cursor-pointer shrink-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            {(["Mes", "Semana", "Día", "Agenda"] as CalendarViewMode[]).map(
              (view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setViewMode(view)}
                  className={`min-h-11 sm:min-h-0 px-2 sm:px-3 flex-1 sm:flex-none rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    viewMode === view
                      ? "bg-[#ff5722] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {view}
                </button>
              ),
            )}
          </div>
        </div>

        {viewMode === "Semana" && (
          <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2 border-t border-slate-100">
            {weekDays.map((date) => {
              const selected = dateFilterActive && isSameDay(date, selectedDate);
              const today = isSameDay(date, todayClean);
              const dayName = date
                .toLocaleDateString("es-ES", { weekday: "short" })
                .toUpperCase();

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => onSelectDate(date)}
                  className={`flex flex-col items-center justify-center min-h-[60px] sm:min-h-0 py-2 sm:py-2.5 px-0.5 rounded-2xl transition-all cursor-pointer border ${
                    selected
                      ? "bg-orange-50 border-orange-200 text-[#ff5722] shadow-xs"
                      : "bg-white border-slate-100 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <span className="text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    {dayName}
                  </span>
                  <span
                    className={`text-sm sm:text-base font-extrabold mt-0.5 ${
                      selected ? "text-[#ff5722]" : "text-slate-800"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  {today && (
                    <span className="w-1 h-1 rounded-full bg-[#ff5722] mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {viewMode === "Mes" && (
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="grid grid-cols-7 gap-1 text-center">
              {["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"].map((d) => (
                <span
                  key={d}
                  className="text-[9px] sm:text-[10px] font-bold text-slate-400 py-1"
                >
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {monthDays.map((date) => {
                const inCurrentMonth =
                  date.getMonth() === currentMonthDate.getMonth();
                const selected = dateFilterActive && isSameDay(date, selectedDate);
                const today = isSameDay(date, todayClean);

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => onSelectDate(date)}
                    className={`h-11 sm:h-9 rounded-xl text-xs font-bold transition-all cursor-pointer border relative ${
                      selected
                        ? "bg-orange-50 border-orange-200 text-[#ff5722]"
                        : inCurrentMonth
                          ? "bg-white border-slate-100 hover:bg-slate-50 text-slate-800"
                          : "bg-slate-50/60 border-transparent text-slate-300"
                    }`}
                  >
                    {date.getDate()}
                    {today && (
                      <span className="w-1 h-1 rounded-full bg-[#ff5722] absolute bottom-1 left-1/2 -translate-x-1/2" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === "Día" && (
          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-1 sm:px-2 py-1 text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-2 capitalize break-words">
              <CalendarDays className="h-4 w-4 text-[#ff5722] shrink-0" />
              {selectedDate.toLocaleDateString("es-ES", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">
              Usa las flechas para cambiar de día
            </span>
          </div>
        )}

        {viewMode === "Agenda" && (
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between px-1 sm:px-2 py-1 text-xs text-slate-500 font-medium">
            <span>
              Mostrando citas según los filtros activos sin restringir a un solo
              día.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
