import { useState, useEffect, useCallback } from "react";
import {
  getEquipoById,
  getEquiposList,
} from "@/services/equipos/equipo.service";
import {
  EquipoBackendItem,
  EquipoHojaVida,
  GetEquiposParams,
} from "@/types/equipo/equipo.type";

interface UseEquiposOptions {
  initialParams?: GetEquiposParams;
}

export const useEquipos = (options?: UseEquiposOptions) => {
  const initialParams = options?.initialParams;

  const [queryParams, setQueryParams] = useState<GetEquiposParams>({
    page: 1,
    limit: 10,
    ...(initialParams || {}),
  });

  const [equiposList, setEquiposList] = useState<EquipoBackendItem[]>([]);
  const [meta, setMeta] = useState({
    total: 0,
    page: 1,
    lastPage: 1,
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEquiposList = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getEquiposList(queryParams);

      if (response && response.data) {
        let items: EquipoBackendItem[] = [];
        let totalRecords = 0;
        let currentPage = queryParams.page || 1;
        let totalPages = 1;

        if (Array.isArray(response.data)) {
          items = response.data;
          totalRecords = items.length;
        } else if (
          typeof response.data === "object" &&
          response.data !== null
        ) {
          const paginatedData = response.data as any;
          items = paginatedData.data || [];
          totalRecords = paginatedData.meta?.total || items.length;
          currentPage = paginatedData.meta?.page || currentPage;
          totalPages =
            paginatedData.meta?.totalPages ||
            paginatedData.meta?.lastPage ||
            totalPages;
        }

        setEquiposList(items);
        setMeta({
          total: totalRecords,
          page: currentPage,
          lastPage: totalPages,
        });
      }
    } catch (err: any) {
      console.error("Error al cargar los equipos de la API:", err);
      setError(
        err?.response?.data?.message ||
          "Ocurrió un error al cargar los equipos.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [queryParams]);

  useEffect(() => {
    fetchEquiposList();
  }, [fetchEquiposList]);

  const updateQuery = (newFilters: Record<string, any>) => {
    setQueryParams((prev) => {
      const updated: Record<string, any> = { ...prev, ...newFilters, page: 1 };

      Object.keys(updated).forEach((key) => {
        if (
          updated[key] === undefined ||
          updated[key] === null ||
          updated[key] === "all" ||
          updated[key] === ""
        ) {
          delete updated[key];
        } else if (
          ["page", "limit", "id_cliente", "id_sucursal", "id_area"].includes(
            key,
          )
        ) {
          updated[key] = Number(updated[key]);
        }
      });

      return updated as GetEquiposParams;
    });
  };

  const setPage = (newPage: number) => {
    setQueryParams((prev) => ({ ...prev, page: newPage }));
  };

  const setLimit = (newLimit: number) => {
    setQueryParams((prev) => ({ ...prev, limit: newLimit, page: 1 }));
  };

  const resetQuery = () => {
    setQueryParams({ page: 1, limit: 10, ...(initialParams || {}) });
  };

  return {
    equiposList,
    meta,
    isLoading,
    error,
    queryParams,
    limit: queryParams.limit || 10,
    updateQuery,
    setPage,
    setLimit,
    resetQuery,
    refetch: fetchEquiposList,
  };
};

/**
 * Hook específico para obtener la hoja de vida de un equipo por ID
 */
export const useEquipoDetail = (id: number | string | undefined) => {
  const [equipo, setEquipo] = useState<EquipoHojaVida | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEquipoDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const response = await getEquipoById(id);
      if (response && response.data) {
        setEquipo(response.data);
      }
    } catch (err: any) {
      console.error(`Error al obtener la hoja de vida del equipo ${id}:`, err);
      setError(
        err?.response?.data?.message ||
          "No se pudo cargar la hoja de vida del equipo.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEquipoDetail();
  }, [fetchEquipoDetail]);

  return {
    equipo,
    isLoading,
    error,
    refetch: fetchEquipoDetail,
  };
};
