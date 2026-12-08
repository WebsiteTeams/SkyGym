import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { ApiError, handle, ok, parseBody, requireAdmin } from "@/lib/api";
import { changePasswordSchema } from "@/lib/validation";
import { Admin } from "@/models";

export const POST = handle(async (req: Request) => {
  const session = await requireAdmin(req);
  const { currentPassword, newPassword } = await parseBody(req, changePasswordSchema);
  await connectDB();
  const admin = await Admin.findById(session.sub).select("+passwordHash");
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    throw new ApiError(400, "Please check the highlighted fields", { currentPassword: "Current password is incorrect" });
  }
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  await admin.save();
  return ok({ updated: true });
});
