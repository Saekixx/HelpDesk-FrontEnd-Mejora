import { useEffect, useState } from "react";
import { obtenerFlujoCitasInsitu } from "../services/soporteInsituDashboard.service";
import type { SoporteInsituFlujoSemanalApi } from "../types/dashboard/soporteInsituApi.types";

export function useFlujoCitasInsitu(days: number) {
  const [data, setData] = useState<SoporteInsituFlujoSemanalApi | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const refetch = () => setRequestId((v) => v + 1);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    setError(null);
    obtenerFlujoCitasInsitu(days)
      .then((d) => { if (activo) setData(d); })
      .catch((e) => { if (activo) setError(e?.message ?? "Error"); })
      .finally(() => { if (activo) setLoading(false); });
    return () => { activo = false; };
  }, [days, requestId]);

  return { data, loading, error, refetch };
}
