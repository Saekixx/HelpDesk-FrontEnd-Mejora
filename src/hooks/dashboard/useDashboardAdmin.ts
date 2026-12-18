import { useCallback, useEffect, useState } from "react";
import { getDashboardAdmin } from "@/services/dashboard/dashboard.service";
import type {
  DashboardAdminData,
  DashboardAdminParams,
} from "@/types/dashboard/dashboard-admin.types";

interface ErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const cleanFilters = (
  filters: DashboardAdminParams,
): DashboardAdminParams => {
  const cleaned: DashboardAdminParams = {};

  if (filters.startDate) cleaned.startDate = filters.startDate;
  if (filters.endDate) cleaned.endDate = filters.endDate;
  if (filters.id_cliente !== undefined && filters.id_cliente !== null) {
    cleaned.id_cliente = filters.id_cliente;
  }

  return cleaned;
};

export const useDashboardAdmin = (initialFilters?: DashboardAdminParams) => {
  const [filters, setFilters] = useState<DashboardAdminParams>(
    () => cleanFilters(initialFilters ?? {}),
  );
  const [data, setData] = useState<DashboardAdminData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getDashboardAdmin(filters);
      setData(response?.data ?? null);
    } catch (err: unknown) {
      const message = (err as ErrorResponse)?.response?.data?.message;
      setError(
        message || "Ocurrió un error al cargar el dashboard de administrador.",
      );
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // Mismo patrón de carga inicial usado por los hooks de listado del proyecto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard();
  }, [fetchDashboard]);

  const updateFilters = useCallback((nextFilters: DashboardAdminParams) => {
    setFilters((prev) => cleanFilters({ ...prev, ...nextFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDashboard,
    filters,
    updateFilters,
    resetFilters,
  };
};
