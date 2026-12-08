import { revalidatePath, revalidateTag } from "next/cache";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, requireAdmin, serialize, toUpdate } from "@/lib/api";
import { getResource } from "@/lib/admin-resources";
import { fieldErrors } from "@/lib/validation";
import { Admin } from "@/models";

type Ctx = { params: Promise<{ resource: string; id: string }> };

/** Blog posts are also cached per page (/blog/[slug]); expire those so edits and deletions show at once. */
function revalidateResource(resource: string, tag?: string, ...docs: (Record<string, unknown> | null | undefined)[]) {
  if (tag) revalidateTag(tag, { expire: 0 });
  if (resource !== "blog") return;
  revalidatePath("/blog");
  for (const slug of new Set(docs.map((d) => d?.slug).filter((s): s is string => typeof s === "string"))) {
    revalidatePath(`/blog/${slug}`);
  }
}

async function load(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  if (!isValidObjectId(id)) throw new ApiError(400, "Invalid identifier");
  return { resource, id, config: getResource(resource) };
}

/** Prevent the last active owner from being removed, demoted or deactivated. */
async function guardOwners(id: string, next: { role?: unknown; active?: unknown } | null, selfId: string) {
  const target = await Admin.findById(id).lean();
  if (!target) throw new ApiError(404, "Not found");
  if (!next && id === selfId) throw new ApiError(400, "You cannot delete your own account");
  const losingOwner = target.role === "owner" && target.active && (!next || next.role !== "owner" || next.active === false);
  if (losingOwner) {
    const owners = await Admin.countDocuments({ role: "owner", active: true });
    if (owners <= 1) throw new ApiError(400, "At least one active owner account is required");
  }
}

export const GET = handle(async (req: Request, ctx: Ctx) => {
  const { id, config } = await load(ctx);
  await requireAdmin(req, config.roles);
  await connectDB();
  const item = await config.model.findById(id).lean();
  if (!item) throw new ApiError(404, "Not found");
  return ok(serialize(item));
});

export const PUT = handle(async (req: Request, ctx: Ctx) => {
  const { resource, id, config } = await load(ctx);
  const session = await requireAdmin(req, config.roles);

  const parsed = config.schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) throw new ApiError(400, "Please check the highlighted fields", fieldErrors(parsed.error));

  await connectDB();
  const existing = await config.model.findById(id).lean<Record<string, unknown>>();
  if (!existing) throw new ApiError(404, "Not found");

  let data = parsed.data as Record<string, unknown>;
  if (resource === "users") await guardOwners(id, data, session.sub);
  if (config.prepare) data = await config.prepare(data, existing);

  const updated = await config.model.findByIdAndUpdate(id, toUpdate(config.schema, data), { new: true, runValidators: true }).lean();
  revalidateResource(resource, config.tag, existing, updated as Record<string, unknown> | null);
  return ok(serialize(updated));
});

export const DELETE = handle(async (req: Request, ctx: Ctx) => {
  const { resource, id, config } = await load(ctx);
  const session = await requireAdmin(req, config.roles);
  await connectDB();
  if (resource === "users") await guardOwners(id, null, session.sub);
  const deleted = await config.model.findByIdAndDelete(id).lean();
  if (!deleted) throw new ApiError(404, "Not found");
  revalidateResource(resource, config.tag, deleted as Record<string, unknown>);
  return ok({ deleted: true });
});
