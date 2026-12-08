import "server-only";

/**
 * Simple in-memory sliding-window rate limiter.
 * Good for a single server instance; for multi-instance deployments swap the store for Redis/Upstash.
 */
type Bucket = number[];
const store = (globalThis as unknown as { __rl?: Map<string, Bucket> }).__rl ?? new Map<string, Bucket>();
(globalThis as unknown as { __rl?: Map<string, Bucket> }).__rl = store;

/**
 * Records a hit for `key` and reports whether it is within `limit` hits per `windowMs`.
 * With `consume: false` it only checks the current state (e.g. to count failed logins only).
 */
export function rateLimit(key: string, limit: number, windowMs: number, { consume = true } = {}): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (store.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    store.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  if (!consume) return { ok: true, retryAfter: 0 };
  hits.push(now);
  store.set(key, hits);
  if (store.size > 5000) {
    for (const [k, v] of store) if (!v.some((t) => now - t < windowMs)) store.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
