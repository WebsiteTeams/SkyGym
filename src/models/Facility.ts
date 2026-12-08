import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface IFacility {
  title: string;
  description: string;
  image?: string;
  icon?: string;
  highlights: string[];
  active: boolean;
  order: number;
}

const FacilitySchema = new Schema<IFacility>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    image: String,
    icon: { type: String, default: "Dumbbell" },
    highlights: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
FacilitySchema.index({ active: 1, order: 1 });

export const Facility = defineModel<IFacility>("Facility", FacilitySchema);
