import "server-only";
import { ApiError } from "./api";
import { clientIp, rateLimit } from "./rate-limit";

/** Removes the anti-spam helper fields before a submission is saved. */
export function withoutSpamFields<T extends { website?: string; startedAt?: number }>(body: T): Omit<T, "website" | "startedAt"> {
  const copy: Partial<T> = { ...body };
  delete copy.website;
  delete copy.startedAt;
  return copy as Omit<T, "website" | "startedAt">;
}

/**
 * Shared protection for public forms:
 *  - per-IP rate limiting
 *  - honeypot field ("website") must be empty
 *  - forms submitted faster than a human could type are treated as bots
 * Returns `true` when the submission looks automated (caller should respond as if it succeeded,
 * so bots get no signal, but skip saving).
 */
export function checkSpam(req: Request, form: string, body: { website?: string; startedAt?: number }) {
  const ip = clientIp(req);
  const rl = rateLimit(`${form}:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.ok) throw new ApiError(429, `Too many submissions. Please try again in ${Math.ceil(rl.retryAfter / 60)} minute(s).`);

  const tooFast = typeof body.startedAt === "number" && body.startedAt > 0 && Date.now() - body.startedAt < 2500;
  return { isBot: Boolean(body.website) || tooFast, ip };
}
