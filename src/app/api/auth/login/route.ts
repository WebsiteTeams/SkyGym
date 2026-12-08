import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, parseBody } from "@/lib/api";
import { loginSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SESSION_MAX_AGE, signSession } from "@/lib/session";
import { SESSION_COOKIE } from "@/config/constants";
import { Admin } from "@/models";

// Compared against when the email is unknown, so both failure paths take similar time.
let dummyHash: string | null = null;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash("sky-gym-timing-guard", 12));

export const POST = handle(async (req: Request) => {
  // Only failed attempts count towards the limit: 8 failures per IP per 15 minutes.
  const key = `login:${clientIp(req)}`;
  const LIMIT = 8;
  const WINDOW = 15 * 60 * 1000;
  if (!rateLimit(key, LIMIT, WINDOW, { consume: false }).ok) {
    throw new ApiError(429, "Too many failed login attempts. Please wait a few minutes and try again.");
  }

  const { email, password } = await parseBody(req, loginSchema);
  await connectDB();
  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const valid = await bcrypt.compare(password, admin?.passwordHash ?? (await getDummyHash()));
  if (!admin || !valid || !admin.active) {
    rateLimit(key, LIMIT, WINDOW);
    throw new ApiError(401, "Incorrect email or password");
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signSession({ sub: admin.id, name: admin.name, email: admin.email, role: admin.role });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return ok({ name: admin.name, role: admin.role });
});
