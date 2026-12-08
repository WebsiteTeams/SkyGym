"use client";

import type { ApiResult } from "@/types";

/** Fetch wrapper for the admin API. Redirects to the login page when the session has expired. */
export async function adminApi<T>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<ApiResult<T>> {
  const { json, headers, ...rest } = init;
  try {
    const res = await fetch(url, {
      ...rest,
      headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      cache: "no-store",
    });
    if (res.status === 401 && typeof window !== "undefined") {
      window.location.replace(`/admin/login?next=${encodeURIComponent(window.location.pathname)}`);
      return { ok: false, error: "Session expired" };
    }
    return (await res.json().catch(() => ({ ok: false, error: "Unexpected server response" }))) as ApiResult<T>;
  } catch {
    return { ok: false, error: "Network error — please try again." };
  }
}

export async function uploadImage(file: File): Promise<ApiResult<{ url: string }>> {
  const body = new FormData();
  body.append("file", file);
  return adminApi<{ url: string }>("/api/admin/upload", { method: "POST", body });
}
