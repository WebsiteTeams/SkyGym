import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, parseBody, requireAdmin } from "@/lib/api";
import { pageSchemas, type PageKey } from "@/lib/validation";
import { TAGS } from "@/lib/cache-tags";
import { defaultAbout, defaultHome } from "@/config/site";
import { Page } from "@/models";

type Ctx = { params: Promise<{ key: string }> };

const defaults = { home: defaultHome, about: defaultAbout } as const;

function pageKey(key: string): PageKey {
  if (!(key in pageSchemas)) throw new ApiError(404, "Unknown page");
  return key as PageKey;
}

export const GET = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin(req);
  const key = pageKey((await params).key);
  await connectDB();
  const doc = await Page.findOne({ key }).lean();
  return ok({ ...defaults[key], ...(doc?.content ?? {}) });
});

export const PUT = handle(async (req: Request, { params }: Ctx) => {
  await requireAdmin(req);
  const key = pageKey((await params).key);
  const content = await parseBody(req, pageSchemas[key]);
  await connectDB();
  await Page.findOneAndUpdate({ key }, { $set: { content } }, { upsert: true });
  revalidateTag(TAGS.pages, { expire: 0 });
  return ok(content);
});
