import { useEffect, useState } from "react";
import { AxiosResponse } from "axios";

/** Generic data-fetching hook with loading + error state. */
export function useFetch<T>(fn: () => Promise<AxiosResponse<T>>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fn()
      .then((r) => active && setData(r.data))
      .catch((e) => active && setError(e.response?.data?.detail || "Request failed"))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
