import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface IMembershipPlan {
  name: string;
  duration: string;
  /** Null until the gym enters a real price in the admin dashboard. */
  price?: number | null;
  currency: string;
  priceNote?: string;
  description?: string;
  benefits: string[];
  featured: boolean;
  active: boolean;
  order: number;
}

const MembershipPlanSchema = new Schema<IMembershipPlan>(
  {
    name: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    price: { type: Number, min: 0, default: null },
    currency: { type: String, default: "INR" },
    priceNote: String,
    description: String,
    benefits: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
MembershipPlanSchema.index({ active: 1, order: 1 });

export const MembershipPlan = defineModel<IMembershipPlan>("MembershipPlan", MembershipPlanSchema);
