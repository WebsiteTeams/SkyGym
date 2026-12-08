import { Schema } from "mongoose";
import { defineModel } from "./_helpers";
import { GALLERY_CATEGORIES } from "@/config/constants";

export interface IGallery {
  title: string;
  image: string;
  /** Optional "after" image for genuine before/after transformations (requires member consent). */
  afterImage?: string;
  category: string;
  alt: string;
  consentConfirmed: boolean;
  active: boolean;
  order: number;
}

const GallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true },
    image: { type: String, required: true },
    afterImage: String,
    category: { type: String, enum: GALLERY_CATEGORIES, default: "Gym Floor" },
    alt: { type: String, required: true },
    consentConfirmed: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
GallerySchema.index({ active: 1, category: 1, order: 1 });

export const Gallery = defineModel<IGallery>("Gallery", GallerySchema);
