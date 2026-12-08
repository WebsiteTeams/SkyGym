import { connectDB } from "@/lib/db";
import { handle, ok, requireAdmin, serialize } from "@/lib/api";
import { BlogPost, Enquiry, Facility, Gallery, MembershipPlan, Testimonial, Trainer, TrialBooking } from "@/models";

async function countBy(model: typeof Enquiry | typeof TrialBooking) {
  const rows = await (model as typeof Enquiry).aggregate<{ _id: string; count: number }>([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
}

/** Total and visible (active / published) count for a content collection. */
type Countable = { countDocuments(filter?: Record<string, unknown>): PromiseLike<number> };
async function contentCount(model: Countable, visible: Record<string, unknown> = { active: true }) {
  const [total, live] = await Promise.all([model.countDocuments(), model.countDocuments(visible)]);
  return { total, live };
}

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  await connectDB();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [enquiryTotal, enquiryWeek, bookingTotal, bookingWeek, planCount, activePlans, enquiryStatus, bookingStatus, recentEnquiries, recentBookings] =
    await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: weekAgo } }),
      TrialBooking.countDocuments(),
      TrialBooking.countDocuments({ createdAt: { $gte: weekAgo } }),
      MembershipPlan.countDocuments(),
      MembershipPlan.countDocuments({ active: true }),
      countBy(Enquiry),
      countBy(TrialBooking),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).select("name phone interestedPlan status source createdAt").lean(),
      TrialBooking.find().sort({ createdAt: -1 }).limit(6).select("name phone preferredDate preferredTime status createdAt").lean(),
    ]);
  const [trainers, facilities, gallery, testimonials, blog] = await Promise.all([
    contentCount(Trainer),
    contentCount(Facility),
    contentCount(Gallery),
    contentCount(Testimonial),
    contentCount(BlogPost, { published: true }),
  ]);

  return ok({
    enquiries: { total: enquiryTotal, lastWeek: enquiryWeek, byStatus: enquiryStatus },
    bookings: { total: bookingTotal, lastWeek: bookingWeek, byStatus: bookingStatus },
    plans: { total: planCount, active: activePlans },
    content: { trainers, facilities, gallery, testimonials, blog },
    recentEnquiries: serialize(recentEnquiries),
    recentBookings: serialize(recentBookings),
  });
});
