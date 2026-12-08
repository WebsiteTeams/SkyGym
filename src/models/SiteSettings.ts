import { Schema } from "mongoose";
import { defineModel } from "./_helpers";

export interface IOpeningHour {
  label: string;
  hours: string;
}

export interface ISiteSettings {
  key: string;
  businessName: string;
  tagline?: string;
  logo?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  mapEmbedUrl?: string;
  mapLink?: string;
  latitude?: number | null;
  longitude?: number | null;
  openingHours: IOpeningHour[];
  social: { instagram?: string; facebook?: string; youtube?: string };
  seo: { defaultTitle?: string; defaultDescription?: string; ogImage?: string; keywords?: string };
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "global", unique: true },
    businessName: { type: String, default: "SKY Gym & Fitness Center" },
    tagline: String,
    logo: String,
    phone: String,
    whatsapp: String,
    email: String,
    address: String,
    city: String,
    region: String,
    postalCode: String,
    country: String,
    mapEmbedUrl: String,
    mapLink: String,
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    openingHours: { type: [{ label: String, hours: String, _id: false }], default: [] },
    social: { instagram: String, facebook: String, youtube: String },
    seo: { defaultTitle: String, defaultDescription: String, ogImage: String, keywords: String },
  },
  { timestamps: true, minimize: false },
);

export const SiteSettings = defineModel<ISiteSettings>("SiteSettings", SiteSettingsSchema);
