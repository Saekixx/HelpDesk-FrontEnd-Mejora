import { useCallback, useEffect, useState } from "react";
import { getEquiposList } from "@/services/equipos/equipo.service";
import type {
  EquipoBackendItem,
  EstadoEquipoApi,
} from "@/types/equipo/equipo.type";

interface UseTrabajadorEquiposOptions {
  /** ID del trabajador autenticado (`usuarios.id_usuario`). */
  idTrabajador?: number | null;
  idCliente?: number | null;
  idSucursal?: number | null;
  idArea?: number | null;
}

const FETCH_PAGE_SIZE = 100;
// Tope de seguridad para no encadenar peticiones sin fin si el backend
// devuelve una paginación inconsistente.
const MAX_FETCH_PAGES = 10;

/**
 * Equipos del trabajador autenticado.
 *
 * El backend (`GET /equipos`) no expone un filtro `id_trabajador`, así que:
 * 1. Solo se consulta cuando hay un ID de trabajador (nunca se trae el
 *    inventario global si la sesión no lo tiene).
 * 2. Se acota la consulta con el cliente/sucursal/área del usuario cuando
 *    existen.
 * 3. Se filtra en cliente por `equipo.id_trabajador` y se pagina localmente.
 *
 * Cuando el backend agregue `id_trabajador` al query, este hook podrá
 * simplificarse para delegar la paginación al servidor.
 */
export const useTrabajadorEquipos = ({
  idTrabajador,
  idCliente,
  idSucursal,
  idArea,
}: UseTrabajadorEquiposOptions) => {
  const [allEquipos, setAllEquipos] = useState<EquipoBackendItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPageState] = useState(1);
  const [limit, setLimitState] = useState(10);
  const [search, setSearch] = useState("");
  const [estado, setEstado] = useState<EstadoEquipoApi | undefined>(undefined);

  const fetchEquipos = useCallback(async () => {
    if (!idTrabajador) {
      setAllEquipos([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const collected: EquipoBackendItem[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const response = await getEquiposList({
          id_cliente: idCliente ?? undefined,
          id_sucursal: idSucursal ?? undefined,
          id_area: idArea ?? undefined,
          asignacion: "Asignados",
          page: currentPage,
          limit: FETCH_PAGE_SIZE,
        });

        const payload = response?.data;
        collected.push(...(payload?.data ?? []));
        totalPages = payload?.meta?.totalPages ?? 1;
        currentPage += 1;
      } while (currentPage <= totalPages && currentPage <= MAX_FETCH_PAGES);

      const propios = collected.filter(
        (equipo) =>
          Number(equipo.id_trabajador) === Number(idTrabajador),
      );
      setAllEquipos(propios);
    } catch (err: unknown) {
      console.error("Error al cargar los equipos del trabajador:", err);
      const apiError = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setAllEquipos([]);
      setError(
        apiError?.response?.data?.message ||
          apiError?.message ||
          "No se pudieron cargar tus equipos.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [idTrabajador, idCliente, idSucursal, idArea]);

  useEffect(() => {
    // Patrón canónico de los hooks de listado del proyecto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEquipos();
  }, [fetchEquipos]);

  const term = search.trim().toLowerCase();
  const filteredEquipos = allEquipos.filter((equipo) => {
    if (estado && equipo.estado !== estado) return false;
    if (!term) return true;

    const haystack = [
      equipo.nombre_equipo,
      equipo.num_serie,
      equipo.marca,
      equipo.tipo,
      equipo.trabajador?.nombre,
      equipo.trabajador?.apellido,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(term);
  });

  const total = filteredEquipos.length;
  const lastPage = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, lastPage);
  const start = (safePage - 1) * limit;
  const items = filteredEquipos.slice(start, start + limit);

  const updateQuery = (filters: { search?: string; estado?: string }) => {
    if ("search" in filters) setSearch(filters.search ?? "");
    if ("estado" in filters) {
      setEstado(
        filters.estado ? (filters.estado as EstadoEquipoApi) : undefined,
      );
    }
    setPageState(1);
  };

  const setLimit = (newLimit: number) => {
    setLimitState(newLimit);
    setPageState(1);
  };

  const resetQuery = () => {
    setSearch("");
    setEstado(undefined);
    setPageState(1);
  };

  return {
    equipos: filteredEquipos,
    items,
    meta: {
      total,
      page: safePage,
      lastPage,
    },
    limit,
    isLoading,
    error,
    queryParams: { search, estado },
    updateQuery,
    setPage: setPageState,
    setLimit,
    resetQuery,
    refetch: fetchEquipos,
  };
};
