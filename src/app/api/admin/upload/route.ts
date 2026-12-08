import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, requireAdmin } from "@/lib/api";
import { Media } from "@/models";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

/** Checks the file's magic bytes so a renamed non-image can't be uploaded. */
function sniff(buf: Buffer): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (buf.subarray(4, 12).toString("ascii").startsWith("ftypavi")) return "image/avif";
  return null;
}

export const POST = handle(async (req: Request) => {
  const session = await requireAdmin(req);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) throw new ApiError(400, "No file received");
  if (file.size > MAX_BYTES) throw new ApiError(413, "Images must be 5 MB or smaller");
  if (!ALLOWED.has(file.type)) throw new ApiError(415, "Upload a JPG, PNG, WebP or AVIF image");

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = sniff(buf);
  if (!detected) throw new ApiError(415, "The file does not appear to be a valid image");

  await connectDB();
  const media = await Media.create({
    filename: file.name.replace(/[^\w.\-]/g, "_").slice(0, 120),
    contentType: detected,
    size: file.size,
    data: buf,
    uploadedBy: session.email,
  });
  return ok({ url: `/api/media/${media.id}` }, { status: 201 });
});
