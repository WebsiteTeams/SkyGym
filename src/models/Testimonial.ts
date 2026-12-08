import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface ITestimonial {
  name: string;
  role?: string;
  quote: string;
  rating: number;
  image?: string;
  /** Must be true before a member photo is shown publicly. */
  photoConsent: boolean;
  featured: boolean;
  active: boolean;
  order: number;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true, trim: true },
    role: String,
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    image: String,
    photoConsent: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
TestimonialSchema.index({ active: 1, featured: -1, order: 1 });

export const Testimonial = defineModel<ITestimonial>("Testimonial", TestimonialSchema);
