import { createLeadRoutes } from "@/lib/leads";
import { bookingUpdateSchema } from "@/lib/validation";
import { BOOKING_STATUSES } from "@/config/constants";
import { TrialBooking } from "@/models";

export const bookingRoutes = createLeadRoutes({
  model: TrialBooking,
  updateSchema: bookingUpdateSchema,
  searchFields: ["name", "phone", "email", "fitnessGoal", "preferredTime"],
  statuses: BOOKING_STATUSES,
});
