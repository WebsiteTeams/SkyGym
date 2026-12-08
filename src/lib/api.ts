import "server-only";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { fieldErrors } from "./validation";
import { verifySession, type SessionPayload } from "./session";
import { SESSION_COOKIE } from "@/config/constants";
import type { Role } from "./roles";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors?: Record<string, string>,
  ) {
    super(message);
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(status: number, error: string, extra?: { fieldErrors?: Record<string, string>; headers?: HeadersInit }) {
  return NextResponse.json({ ok: false, error, fieldErrors: extra?.fieldErrors }, { status, headers: extra?.headers });
}

/** Parses and validates a JSON body, throwing a 400 ApiError with per-field messages. */
export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body");
  }
  const result = schema.safeParse(raw);
  if (!result.success) throw new ApiError(400, "Please check the highlighted fields", fieldErrors(result.error));
  return result.data;
}

/** Wraps a route handler with consistent error handling. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (err) {
      unstable_rethrow(err); // let Next.js internal signals (e.g. dynamic rendering) through
      if (err instanceof ApiError) return fail(err.status, err.message, { fieldErrors: err.fieldErrors });
      if (err && typeof err === "object" && "code" in err && (err as { code: number }).code === 11000) {
        return fail(409, "A record with this value already exists");
      }
      if (err && typeof err === "object" && "name" in err && (err as { name: string }).name === "CastError") {
        return fail(400, "Invalid identifier");
      }
      console.error("[api]", err);
      return fail(500, "Something went wrong. Please try again.");
    }
  };
}

/**
 * Verifies the admin session (defence in depth – proxy.ts also guards /api/admin)
 * and, for state-changing requests, that the request comes from this origin (CSRF).
 */
export async function requireAdmin(req: Request, roles?: Role[]): Promise<SessionPayload> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  if (!session) throw new ApiError(401, "Not authenticated");
  if (roles && !roles.includes(session.role)) throw new ApiError(403, "You do not have permission for this action");

  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) throw new ApiError(403, "Cross-origin request blocked");
  }
  return session;
}

/**
 * Builds a Mongo update from validated form data. Optional fields the admin cleared come
 * through as `undefined`; they are `$unset` so the old value is really removed.
 */
export function toUpdate(schema: z.ZodType, data: Record<string, unknown>) {
  const shape = (schema as unknown as { shape?: Record<string, unknown> }).shape ?? {};
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, ""> = {};
  for (const key of new Set([...Object.keys(shape), ...Object.keys(data)])) {
    if (data[key] === undefined) $unset[key] = "";
    else $set[key] = data[key];
  }
  delete $unset.password; // virtual form field (users), never stored
  return Object.keys($unset).length ? { $set, $unset } : { $set };
}

/**
 * Converts a lean Mongo document into plain JSON: `_id` becomes `id` (also in nested
 * sub-documents), dates become ISO strings and private fields are dropped.
 */
export function serialize<T = Record<string, unknown>>(doc: unknown): T {
  return JSON.parse(
    JSON.stringify(doc, function (key, value) {
      if (key === "__v" || key === "passwordHash" || key === "ip" || key === "data") return undefined;
      if (value && typeof value === "object" && !Array.isArray(value) && "_id" in value) {
        const { _id, ...rest } = value as { _id: { toString(): string } };
        return { id: String(_id), ...rest };
      }
      return value;
    }),
  ) as T;
}
