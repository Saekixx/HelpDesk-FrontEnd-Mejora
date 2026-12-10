import { useState, useEffect, useCallback } from "react";
import {
  getCitasSoporte,
  getCitaSoporteById,
} from "@/services/citas/cita-soporte.service";
import {
  CitaSoporteDetail,
  CitaSoporteListItem,
  GetCitasSoporteParams,
} from "@/types/cita/cita-soporte.type";
import { toast } from "sonner";
import { getMutationErrorMessage } from "@/lib/mutation-error";

export const useCitasSoporte = (initialParams?: GetCitasSoporteParams) => {
  const [params, setParams] = useState<GetCitasSoporteParams>({
    page: 1,
    limit: 10,
    ...initialParams,
  });
  const [citas, setCitas] = useState<CitaSoporteListItem[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: initialParams?.page || 1,
    limit: initialParams?.limit || 10,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCitas = useCallback(
    async (overrideParams?: GetCitasSoporteParams) => {
      const queryParams = { ...params, ...overrideParams };
      setIsLoading(true);
      setError(null);

      try {
        const res = await getCitasSoporte(queryParams);
        const list = Array.isArray(res?.data) ? res.data : [];
        const meta = res?.meta;
        const totalPages = Math.max(
          1,
          Number(res?.totalPages ?? meta?.totalPages ?? 1) || 1,
        );

        setCitas(list);
        setPagination({
          total: res?.total ?? meta?.total ?? list.length,
          page: res?.page ?? meta?.page ?? queryParams.page ?? 1,
          limit: res?.limit ?? meta?.limit ?? queryParams.limit ?? 10,
          totalPages,
        });
      } catch (err: unknown) {
        const message = getMutationErrorMessage(
          err,
          "No se pudieron obtener las citas de soporte.",
        );
        setError(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [params],
  );

  useEffect(() => {
    // Patrón canónico de los hooks de listado del proyecto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCitas();
  }, [fetchCitas]);

  const updateParams = (newParams: Partial<GetCitasSoporteParams>) => {
    setParams((prev) => {
      const next: Record<string, unknown> = { ...prev };

      // Una clave enviada como undefined/null/"" significa "quitar este filtro":
      // se elimina del estado para que nunca viaje en la siguiente consulta.
      Object.entries(newParams).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") {
          delete next[key];
        } else {
          next[key] = value;
        }
      });

      next.page = newParams.page ?? 1;
      return next as GetCitasSoporteParams;
    });
  };

  return {
    citas,
    pagination,
    params,
    isLoading,
    error,
    updateParams,
    refetch: fetchCitas,
  };
};

export const useCitaSoporteDetail = (id?: number | string | null) => {
  const [cita, setCita] = useState<CitaSoporteDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!id) {
      setCita(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getCitaSoporteById(id);
      setCita(data);
    } catch (err: unknown) {
      const message = getMutationErrorMessage(
        err,
        "No se pudo obtener el detalle de la cita.",
      );
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // Patrón canónico de los hooks de detalle del proyecto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDetail();
  }, [fetchDetail]);

  return {
    cita,
    isLoading,
    error,
    refetch: fetchDetail,
  };
};
