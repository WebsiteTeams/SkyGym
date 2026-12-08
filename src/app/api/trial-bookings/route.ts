import { connectDB } from "@/lib/db";
import { handle, ok, parseBody } from "@/lib/api";
import { trialBookingSchema } from "@/lib/validation";
import { checkSpam, withoutSpamFields } from "@/lib/spam";
import { TrialBooking } from "@/models";

export const POST = handle(async (req: Request) => {
  const body = await parseBody(req, trialBookingSchema);
  const { isBot, ip } = checkSpam(req, "trial", body);
  if (isBot) return ok({ received: true });

  const { preferredDate, ...data } = withoutSpamFields(body);
  await connectDB();

  const recent = await TrialBooking.findOne({ phone: data.phone, createdAt: { $gt: new Date(Date.now() - 120_000) } }).lean();
  if (!recent) {
    await TrialBooking.create({ ...data, preferredDate: new Date(`${preferredDate.slice(0, 10)}T00:00:00.000Z`), ip });
  }
  return ok({ received: true }, { status: 201 });
});
