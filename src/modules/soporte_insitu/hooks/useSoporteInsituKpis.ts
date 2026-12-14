import { useEffect, useState } from "react";
import { obtenerKpisInsitu } from "../services/soporteInsituDashboard.service";
import type { SoporteInsituKpisApi } from "../types/dashboard/soporteInsituApi.types";

export function useSoporteInsituKpis() {
  const [data, setData] = useState<SoporteInsituKpisApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const refetch = () => setRequestId((v) => v + 1);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    setError(null);
    obtenerKpisInsitu()
      .then((d) => { if (activo) setData(d); })
      .catch((e) => { if (activo) setError(e?.message ?? "Error"); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, [requestId]);

  return { data, loading, error, refetch };
}
