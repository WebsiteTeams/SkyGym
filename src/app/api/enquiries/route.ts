import { connectDB } from "@/lib/db";
import { handle, ok, parseBody } from "@/lib/api";
import { enquirySchema } from "@/lib/validation";
import { checkSpam, withoutSpamFields } from "@/lib/spam";
import { Enquiry } from "@/models";

export const POST = handle(async (req: Request) => {
  const body = await parseBody(req, enquirySchema);
  const { isBot, ip } = checkSpam(req, "enquiry", body);
  if (isBot) return ok({ received: true });

  const data = withoutSpamFields(body);
  await connectDB();

  // Avoid duplicate leads from double-clicks / resubmits within 2 minutes.
  const recent = await Enquiry.findOne({ phone: data.phone, createdAt: { $gt: new Date(Date.now() - 120_000) } }).lean();
  if (!recent) await Enquiry.create({ ...data, ip });

  return ok({ received: true }, { status: 201 });
});
