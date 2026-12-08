import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/api";
import { TAGS } from "@/lib/cache-tags";
import { BRAND, defaultAbout, defaultHome } from "@/config/site";
import { BlogPost, Facility, Gallery, MembershipPlan, Page, SiteSettings, Testimonial, Trainer } from "@/models";
import type {
  AboutContent,
  FacilityItem,
  GalleryItem,
  HomeContent,
  Plan,
  Post,
  PostSummary,
  Settings,
  TestimonialItem,
  TrainerItem,
} from "@/types";

/**
 * Public, cached reads. Admin writes call revalidateTag() with the matching tag,
 * so visitors see changes immediately while normal traffic is served from cache.
 * If the database is unreachable we fall back to safe defaults with a very short
 * cache life, so the site stays up and recovers automatically.
 */
async function safely<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.error(`[content] ${label} failed:`, err instanceof Error ? err.message : err);
    cacheLife("seconds");
    return fallback;
  }
}

const defaultSettings: Settings = { businessName: BRAND, openingHours: [], social: {}, seo: {} };

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("hours");
  return safely(
    "settings",
    async () => {
      await connectDB();
      const doc = await SiteSettings.findOne({ key: "global" }).lean();
      if (!doc) return defaultSettings;
      const s = serialize<Settings & { id?: string; key?: string; createdAt?: string; updatedAt?: string }>(doc);
      return {
        ...defaultSettings,
        ...s,
        businessName: s.businessName || BRAND,
        openingHours: s.openingHours ?? [],
        social: s.social ?? {},
        seo: s.seo ?? {},
      };
    },
    defaultSettings,
  );
}

async function getPageContent<T extends object>(key: string, defaults: T): Promise<T> {
  "use cache";
  cacheTag(TAGS.pages);
  cacheLife("hours");
  return safely(
    `page:${key}`,
    async () => {
      await connectDB();
      const doc = await Page.findOne({ key }).lean();
      return { ...defaults, ...((doc?.content as Partial<T>) ?? {}) };
    },
    defaults,
  );
}

export const getHomeContent = () => getPageContent<HomeContent>("home", defaultHome);
export const getAboutContent = () => getPageContent<AboutContent>("about", defaultAbout);

export async function getPlans(): Promise<Plan[]> {
  "use cache";
  cacheTag(TAGS.plans);
  cacheLife("hours");
  return safely(
    "plans",
    async () => {
      await connectDB();
      const docs = await MembershipPlan.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean();
      return serialize<Plan[]>(docs).map((p) => ({ ...p, price: p.price ?? null, benefits: p.benefits ?? [] }));
    },
    [],
  );
}

export async function getTrainers(): Promise<TrainerItem[]> {
  "use cache";
  cacheTag(TAGS.trainers);
  cacheLife("hours");
  return safely(
    "trainers",
    async () => {
      await connectDB();
      return serialize<TrainerItem[]>(await Trainer.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean());
    },
    [],
  );
}

export async function getFacilities(): Promise<FacilityItem[]> {
  "use cache";
  cacheTag(TAGS.facilities);
  cacheLife("hours");
  return safely(
    "facilities",
    async () => {
      await connectDB();
      return serialize<FacilityItem[]>(await Facility.find({ active: true }).sort({ order: 1, createdAt: 1 }).lean());
    },
    [],
  );
}

export async function getGallery(): Promise<GalleryItem[]> {
  "use cache";
  cacheTag(TAGS.gallery);
  cacheLife("hours");
  return safely(
    "gallery",
    async () => {
      await connectDB();
      // Transformation images are only ever shown with confirmed member consent.
      const docs = await Gallery.find({
        active: true,
        $or: [{ category: { $ne: "Transformations" } }, { consentConfirmed: true }],
      })
        .sort({ order: 1, createdAt: -1 })
        .lean();
      return serialize<GalleryItem[]>(docs);
    },
    [],
  );
}

export async function getTestimonials(): Promise<TestimonialItem[]> {
  "use cache";
  cacheTag(TAGS.testimonials);
  cacheLife("hours");
  return safely(
    "testimonials",
    async () => {
      await connectDB();
      const docs = serialize<(TestimonialItem & { photoConsent?: boolean })[]>(
        await Testimonial.find({ active: true }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      );
      // Member photos are only shown when consent has been recorded.
      return docs.map(({ photoConsent, ...t }) => ({ ...t, image: photoConsent ? t.image : undefined }));
    },
    [],
  );
}

const postFields = "title slug excerpt coverImage category author readMinutes publishedAt";

export async function getPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");
  return safely(
    "posts",
    async () => {
      await connectDB();
      const docs = await BlogPost.find({ published: true }).sort({ publishedAt: -1 }).select(postFields).lean();
      return serialize<PostSummary[]>(docs).map((p) => ({ ...p, publishedAt: p.publishedAt ?? null }));
    },
    [],
  );
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");
  return safely(
    `post:${slug}`,
    async () => {
      await connectDB();
      const doc = await BlogPost.findOne({ slug, published: true }).lean();
      return doc ? serialize<Post>(doc) : null;
    },
    null,
  );
}
