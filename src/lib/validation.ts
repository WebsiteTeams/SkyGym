import { z } from "zod";
import {
  ADMIN_ROLES_LIST,
} from "./roles";
import {
  BLOG_CATEGORIES,
  BOOKING_STATUSES,
  ENQUIRY_STATUSES,
  FACILITY_ICONS,
  FITNESS_GOALS,
  GALLERY_CATEGORIES,
  TRIAL_TIME_SLOTS,
} from "@/config/constants";

/* ---------- primitives ---------- */

const text = (max: number) => z.string().trim().max(max, `Must be ${max} characters or fewer`);
const optText = (max: number) => text(max).optional().or(z.literal("")).transform((v) => v || undefined);

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .regex(/^[+]?[\d\s\-()]{7,20}$/, "Enter a valid phone number")
  .refine((v) => v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15, "Enter a valid phone number");

const optEmail = z
  .string()
  .trim()
  .max(160)
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email address")
  .transform((v) => (v ? v.toLowerCase() : undefined));

/** Image references: uploaded media (/api/media/...), a local /images path or an https URL. */
const isImageRef = (v: string) => v.startsWith("/api/media/") || v.startsWith("/images/") || /^https:\/\/[^\s]+$/.test(v);
const IMAGE_MSG = "Image must be an uploaded file or an https URL";

export const imageRef = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === "" || isImageRef(v), IMAGE_MSG)
  .optional()
  .transform((v) => v || undefined);

export const requiredImage = z.string().trim().min(1, "Image is required").max(600).refine(isImageRef, IMAGE_MSG);

/**
 * Optional number that may be cleared. Empty / null / undefined become null *before* coercion
 * (z.coerce.number() would otherwise turn null into 0).
 */
const nullableNumber = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v === null || v === undefined ? null : v), z.coerce.number().min(min).max(max).nullable());

const optUrl = z
  .string()
  .trim()
  .max(600)
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || /^https?:\/\//.test(v), "Must be a full URL starting with https://")
  .transform((v) => v || undefined);

const stringList = (maxItems: number, maxLen: number) =>
  z
    .array(z.string().trim().max(maxLen))
    .max(maxItems)
    .transform((arr) => arr.filter(Boolean));

/* ---------- public forms ---------- */

/** Anti-spam fields included with every public form. */
const antiSpam = {
  website: z.string().max(1000).optional(), // honeypot – checked silently in checkSpam()
  startedAt: z.coerce.number().optional(), // timestamp when the form was rendered
};

export const enquirySchema = z.object({
  name: text(80).min(2, "Please enter your name"),
  phone: phoneSchema,
  email: optEmail,
  interestedPlan: optText(120),
  message: optText(2000),
  source: z.enum(["contact", "membership", "homepage", "whatsapp", "website"]).default("website"),
  ...antiSpam,
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const trialBookingSchema = z.object({
  name: text(80).min(2, "Please enter your name"),
  phone: phoneSchema,
  email: optEmail,
  preferredDate: z
    .string()
    .min(1, "Choose a preferred date")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Choose a valid date")
    .refine((v) => {
      const d = new Date(`${v.slice(0, 10)}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const max = new Date(today);
      max.setDate(max.getDate() + 90);
      return d >= today && d <= max;
    }, "Choose a date within the next 90 days"),
  preferredTime: z.enum(TRIAL_TIME_SLOTS, { error: "Choose a preferred time" }),
  fitnessGoal: z.enum(FITNESS_GOALS).optional().or(z.literal("")).transform((v) => v || undefined),
  message: optText(1000),
  ...antiSpam,
});
export type TrialBookingInput = z.infer<typeof trialBookingSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required").max(200),
});

/* ---------- admin: content ---------- */

export const planSchema = z.object({
  name: text(80).min(2),
  duration: text(60).min(2),
  price: nullableNumber(0, 10_000_000),
  currency: text(8).default("INR"),
  priceNote: optText(120),
  description: optText(400),
  benefits: stringList(20, 160),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const trainerSchema = z.object({
  name: text(80).min(2),
  specialisation: text(120).min(2),
  experience: optText(60),
  qualifications: stringList(12, 160),
  bio: optText(1200),
  image: imageRef,
  instagram: optUrl,
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const facilitySchema = z.object({
  title: text(80).min(2),
  description: text(800).min(10),
  image: imageRef,
  icon: z.enum(FACILITY_ICONS).default("Dumbbell"),
  highlights: stringList(8, 120),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const gallerySchema = z
  .object({
    title: text(120).min(2),
    image: requiredImage,
    afterImage: imageRef,
    category: z.enum(GALLERY_CATEGORIES),
    alt: text(200).min(4, "Describe the image for accessibility"),
    consentConfirmed: z.boolean().default(false),
    active: z.boolean().default(true),
    order: z.coerce.number().int().default(0),
  })
  .refine((v) => v.category !== "Transformations" || v.consentConfirmed, {
    message: "Transformation photos require confirmed written consent from the member",
    path: ["consentConfirmed"],
  });

export const testimonialSchema = z.object({
  name: text(80).min(2),
  role: optText(80),
  quote: text(1200).min(10),
  rating: z.coerce.number().int().min(1).max(5),
  image: imageRef,
  photoConsent: z.boolean().default(false),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
  order: z.coerce.number().int().default(0),
});

export const blogSchema = z.object({
  title: text(160).min(4),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only")
    .optional()
    .or(z.literal("")),
  excerpt: text(300).min(10),
  content: text(40000).min(20),
  coverImage: imageRef,
  category: z.enum(BLOG_CATEGORIES),
  author: text(80).default("SKY Gym Team"),
  readMinutes: z.coerce.number().int().min(1).max(60).default(4),
  published: z.boolean().default(false),
});

export const adminUserSchema = z.object({
  name: text(80).min(2),
  email: z.email().trim().toLowerCase(),
  role: z.enum(ADMIN_ROLES_LIST),
  active: z.boolean().default(true),
  password: z.string().min(10, "Password must be at least 10 characters").max(200).optional().or(z.literal("")),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10, "Password must be at least 10 characters").max(200),
});

/* ---------- admin: enquiries & bookings ---------- */

export const enquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES).optional(),
  note: text(1000).min(1).optional(),
});

export const bookingUpdateSchema = z.object({
  status: z.enum(BOOKING_STATUSES).optional(),
  preferredDate: z
    .string()
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date")
    .optional(),
  preferredTime: z.enum(TRIAL_TIME_SLOTS).optional(),
  note: text(1000).min(1).optional(),
});

/* ---------- admin: settings & pages ---------- */

export const settingsSchema = z.object({
  businessName: text(120).min(2),
  tagline: optText(160),
  logo: imageRef,
  phone: optText(30),
  whatsapp: optText(30),
  email: optEmail,
  address: optText(240),
  city: optText(80),
  region: optText(80),
  postalCode: optText(20),
  country: optText(80),
  mapEmbedUrl: optUrl,
  mapLink: optUrl,
  latitude: nullableNumber(-90, 90),
  longitude: nullableNumber(-180, 180),
  openingHours: z.array(z.object({ label: text(60), hours: text(60) })).max(10).transform((a) => a.filter((h) => h.label && h.hours)),
  social: z.object({ instagram: optUrl, facebook: optUrl, youtube: optUrl }),
  seo: z.object({
    defaultTitle: optText(80),
    defaultDescription: optText(200),
    ogImage: imageRef,
    keywords: optText(300),
  }),
});

export const homeContentSchema = z.object({
  heroEyebrow: text(80),
  heroTitle: text(120).min(4),
  heroSubtitle: text(400),
  heroImage: requiredImage,
  introEyebrow: text(80),
  introTitle: text(200),
  introBody: text(1500),
  introImage: requiredImage,
  missionTitle: text(80),
  missionBody: text(600),
  ctaTitle: text(120),
  ctaSubtitle: text(500),
});

export const aboutContentSchema = z.object({
  title: text(160),
  intro: text(800),
  story: text(3000),
  storyImage: requiredImage,
  mission: text(600),
  vision: text(600),
  values: z.array(z.object({ title: text(80), body: text(300) })).max(8),
});

export const pageSchemas = { home: homeContentSchema, about: aboutContentSchema } as const;
export type PageKey = keyof typeof pageSchemas;

/** Converts a ZodError into a { field: message } map for form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
