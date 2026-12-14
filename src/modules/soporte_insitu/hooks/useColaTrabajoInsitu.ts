import { useEffect, useState } from "react";
import { obtenerColaTrabajoInsitu } from "../services/soporteInsituDashboard.service";
import type { SoporteInsituColaCitaApi } from "../types/dashboard/soporteInsituApi.types";

export function useColaTrabajoInsitu(queueLimit: number) {
  const [data, setData] = useState<SoporteInsituColaCitaApi[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const refetch = () => setRequestId((v) => v + 1);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    setError(null);
    obtenerColaTrabajoInsitu(queueLimit)
      .then((d) => { if (activo) setData(d); })
      .catch((e) => { if (activo) setError(e?.message ?? "Error"); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, [queueLimit, requestId]);

  return { data, loading, error, refetch };
}
