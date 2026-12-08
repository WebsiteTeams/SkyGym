import { createLeadRoutes } from "@/lib/leads";
import { enquiryUpdateSchema } from "@/lib/validation";
import { ENQUIRY_STATUSES } from "@/config/constants";
import { Enquiry } from "@/models";

export const enquiryRoutes = createLeadRoutes({
  model: Enquiry,
  updateSchema: enquiryUpdateSchema,
  searchFields: ["name", "phone", "email", "interestedPlan", "message"],
  statuses: ENQUIRY_STATUSES,
});
