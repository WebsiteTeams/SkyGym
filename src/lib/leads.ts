import "server-only";
import type { Model } from "mongoose";
import { isValidObjectId } from "mongoose";
import type { z } from "zod";
import { connectDB } from "./db";
import { ApiError, handle, ok, parseBody, requireAdmin, serialize } from "./api";

type IdCtx = { params: Promise<{ id: string }> };

const SORTABLE = ["createdAt", "name", "status", "preferredDate"];

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Builds list/detail/update/delete handlers for lead collections (enquiries, trial bookings):
 * search, status filter, pagination, status updates and internal notes.
 */
export function createLeadRoutes<S extends z.ZodType>(opts: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  updateSchema: S;
  searchFields: string[];
  statuses: readonly string[];
}) {
  const list = handle(async (req: Request) => {
    await requireAdmin(req);
    const sp = new URL(req.url).searchParams;
    const q = sp.get("q")?.trim();
    const status = sp.get("status");
    const page = Math.max(1, Number(sp.get("page")) || 1);
    const limit = Math.min(100, Math.max(5, Number(sp.get("limit")) || 20));

    const filter: Record<string, unknown> = {};
    if (status && opts.statuses.includes(status)) filter.status = status;
    if (q) filter.$or = opts.searchFields.map((f) => ({ [f]: { $regex: escapeRegex(q), $options: "i" } }));

    const requested = sp.get("sort") ?? "";
    const sortField = SORTABLE.includes(requested) ? requested : "createdAt";
    const direction = sp.get("dir") === "asc" ? 1 : -1;

    await connectDB();
    const [items, total] = await Promise.all([
      opts.model.find(filter).sort({ [sortField]: direction, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      opts.model.countDocuments(filter),
    ]);
    return ok({ items: serialize(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  });

  const get = handle(async (req: Request, { params }: IdCtx) => {
    await requireAdmin(req);
    const { id } = await params;
    if (!isValidObjectId(id)) throw new ApiError(400, "Invalid identifier");
    await connectDB();
    const item = await opts.model.findById(id).lean();
    if (!item) throw new ApiError(404, "Not found");
    return ok(serialize(item));
  });

  const update = handle(async (req: Request, { params }: IdCtx) => {
    const session = await requireAdmin(req);
    const { id } = await params;
    if (!isValidObjectId(id)) throw new ApiError(400, "Invalid identifier");
    const { note, preferredDate, ...rest } = (await parseBody(req, opts.updateSchema)) as {
      note?: string;
      preferredDate?: string;
    } & Record<string, unknown>;

    const $set: Record<string, unknown> = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined));
    if (preferredDate) $set.preferredDate = new Date(`${preferredDate.slice(0, 10)}T00:00:00.000Z`);
    const updateDoc: Record<string, unknown> = {};
    if (Object.keys($set).length) updateDoc.$set = $set;
    if (note) updateDoc.$push = { notes: { text: note, author: session.name || session.email, createdAt: new Date() } };
    if (!Object.keys(updateDoc).length) throw new ApiError(400, "Nothing to update");

    await connectDB();
    const item = await opts.model.findByIdAndUpdate(id, updateDoc, { new: true, runValidators: true }).lean();
    if (!item) throw new ApiError(404, "Not found");
    return ok(serialize(item));
  });

  const remove = handle(async (req: Request, { params }: IdCtx) => {
    await requireAdmin(req, ["owner"]);
    const { id } = await params;
    if (!isValidObjectId(id)) throw new ApiError(400, "Invalid identifier");
    await connectDB();
    const deleted = await opts.model.findByIdAndDelete(id).lean();
    if (!deleted) throw new ApiError(404, "Not found");
    return ok({ deleted: true });
  });

  return { list, get, update, remove };
}
