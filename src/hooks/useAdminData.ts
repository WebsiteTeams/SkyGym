"use client";

import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { adminApi } from "@/lib/admin-client";

/**
 * Loads JSON from an admin API endpoint. Re-fetches when `url` changes or `reload()` is called,
 * and ignores responses from superseded requests.
 */
export function useAdminData<T>(url: string): {
  data: T | null;
  error: string | null;
  reload: () => void;
  setData: Dispatch<SetStateAction<T | null>>;
} {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    adminApi<T>(url).then((r) => {
      if (ignore) return;
      setError(r.ok ? null : r.error);
      if (r.ok) setData(r.data);
    });
    return () => {
      ignore = true;
    };
  }, [url, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload, setData };
}
