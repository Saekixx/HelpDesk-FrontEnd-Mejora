import { useCallback, useEffect, useRef, useState } from "react";

// Estado que exponen todos los hooks de sección del dashboard del cliente trabajador
export interface SeccionDashboardState<T> {
  data: T | null; // null hasta la primera carga exitosa; se conserva al refrescar o fallar
  loading: boolean; // true durante la carga inicial y durante cada refetch
  error: string | null; // Mensaje legible de la última carga fallida (null si fue exitosa)
  refetch: () => Promise<void>; // Nunca rechaza: los errores se reflejan en `error`
}

/**
 * Hook base para cargar una sección del dashboard de forma independiente.
 * - `cargar` debe ser estable (función de módulo o `useCallback`): al cambiar, se vuelve a cargar.
 * - Descarta las respuestas obsoletas (una nueva solicitud, un cambio de parámetros o el
 *   desmontaje invalidan las anteriores), así una respuesta lenta nunca pisa a una más reciente
 *   ni actualiza el estado de un componente desmontado.
 */
export const useSeccionDashboard = <T>(
  cargar: () => Promise<T>,
  mensajeError: string,
): SeccionDashboardState<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const montadoRef = useRef(false);
  const ultimaSolicitudRef = useRef(0);

  const refetch = useCallback(async () => {
    const solicitud = ++ultimaSolicitudRef.current;
    const esVigente = () =>
      montadoRef.current && solicitud === ultimaSolicitudRef.current;

    setLoading(true);
    setError(null);

    try {
      const resultado = await cargar();
      if (esVigente()) setData(resultado);
    } catch (err: unknown) {
      if (esVigente()) {
        setError(
          err instanceof Error && err.message ? err.message : mensajeError,
        );
      }
    } finally {
      if (esVigente()) setLoading(false);
    }
  }, [cargar, mensajeError]);

  useEffect(() => {
    montadoRef.current = true;
    // Patrón canónico de los hooks de carga del proyecto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refetch();
    return () => {
      montadoRef.current = false;
    };
  }, [refetch]);

  return { data, loading, error, refetch };
};
