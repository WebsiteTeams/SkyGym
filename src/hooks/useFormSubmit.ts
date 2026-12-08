"use client";

import { useCallback, useState } from "react";
import type { ApiResult } from "@/types";

export type SubmitState = "idle" | "submitting" | "success" | "error";

/** Posts JSON to an API route and tracks loading / success / field errors. */
export function useFormSubmit<T = unknown>(url: string, method: "POST" | "PUT" | "PATCH" = "POST") {
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const submit = useCallback(
    async (payload: unknown): Promise<T | null> => {
      setState("submitting");
      setError(null);
      setFieldErrors({});
      try {
        const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const json = (await res.json().catch(() => ({ ok: false, error: "Unexpected server response" }))) as ApiResult<T>;
        if (!json.ok) {
          setError(json.error);
          setFieldErrors(json.fieldErrors ?? {});
          setState("error");
          return null;
        }
        setState("success");
        return json.data;
      } catch {
        setError("Network error — please check your connection and try again.");
        setState("error");
        return null;
      }
    },
    [url, method],
  );

  const reset = useCallback(() => {
    setState("idle");
    setError(null);
    setFieldErrors({});
  }, []);

  return { state, error, fieldErrors, submit, reset, submitting: state === "submitting" };
}
