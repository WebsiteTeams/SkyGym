import { handle, ok, requireAdmin } from "@/lib/api";

export const GET = handle(async (req: Request) => {
  const session = await requireAdmin(req);
  return ok({ id: session.sub, name: session.name, email: session.email, role: session.role });
});
