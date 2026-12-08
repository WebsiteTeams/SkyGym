import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, requireAdmin, serialize } from "@/lib/api";
import { getResource } from "@/lib/admin-resources";
import { fieldErrors } from "@/lib/validation";

type Ctx = { params: Promise<{ resource: string }> };

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const GET = handle(async (req: Request, { params }: Ctx) => {
  const config = getResource((await params).resource);
  await requireAdmin(req, config.roles);
  await connectDB();

  const q = new URL(req.url).searchParams.get("q")?.trim();
  const filter = q ? { $or: config.searchFields.map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } })) } : {};
  const items = await config.model.find(filter).sort(config.sort).limit(500).lean();
  return ok(serialize(items));
});

export const POST = handle(async (req: Request, { params }: Ctx) => {
  const config = getResource((await params).resource);
  await requireAdmin(req, config.roles);

  const parsed = config.schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "Please check the highlighted fields", fieldErrors(parsed.error));

  await connectDB();
  let data = parsed.data as Record<string, unknown>;
  if (config.prepare) data = await config.prepare(data, null);
  const created = await config.model.create(data);
  if (config.tag) revalidateTag(config.tag, { expire: 0 });
  return ok(serialize(created.toObject()), { status: 201 });
});
