/**
 * Session token helpers (JWT, HS256). Kept free of Node-only imports so it can run in proxy.ts.
 */
import { jwtVerify, SignJWT } from "jose";
import type { Role } from "./roles";

export interface SessionPayload {
  sub: string;
  name: string;
  email: string;
  role: Role;
}

export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(secret);
}

export async function signSession(payload: SessionPayload) {
  return new SignJWT({ name: payload.name, email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setIssuer("sky-gym")
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { issuer: "sky-gym", algorithms: ["HS256"] });
    if (!payload.sub || (payload.role !== "owner" && payload.role !== "editor")) return null;
    return {
      sub: payload.sub,
      name: String(payload.name ?? ""),
      email: String(payload.email ?? ""),
      role: payload.role,
    };
  } catch {
    return null;
  }
}
