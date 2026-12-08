import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { Media } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isValidObjectId(id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const media = await Media.findById(id).select("+data contentType").lean();
  if (!media) return new Response("Not found", { status: 404 });
  // Lean queries return a BSON Binary; its `.buffer` holds the bytes.
  const raw = media.data as unknown as Buffer | { buffer: Uint8Array };
  const body = new Uint8Array(Buffer.isBuffer(raw) ? raw : raw.buffer);
  return new Response(body, {
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
