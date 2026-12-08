import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { handle, ok, parseBody, requireAdmin, serialize, toUpdate } from "@/lib/api";
import { settingsSchema } from "@/lib/validation";
import { TAGS } from "@/lib/cache-tags";
import { SiteSettings } from "@/models";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  await connectDB();
  const doc = await SiteSettings.findOneAndUpdate({ key: "global" }, { $setOnInsert: { key: "global" } }, { upsert: true, new: true }).lean();
  return ok(serialize(doc));
});

export const PUT = handle(async (req: Request) => {
  await requireAdmin(req, ["owner"]);
  const data = await parseBody(req, settingsSchema);
  await connectDB();
  const doc = await SiteSettings.findOneAndUpdate({ key: "global" }, toUpdate(settingsSchema, data), { upsert: true, new: true, runValidators: true }).lean();
  revalidateTag(TAGS.settings, { expire: 0 });
  return ok(serialize(doc));
});
