import "server-only";
import type { Model } from "mongoose";
import bcrypt from "bcryptjs";
import type { z } from "zod";
import { Admin, BlogPost, Facility, Gallery, MembershipPlan, Testimonial, Trainer } from "@/models";
import {
  adminUserSchema,
  blogSchema,
  facilitySchema,
  gallerySchema,
  planSchema,
  testimonialSchema,
  trainerSchema,
} from "./validation";
import { TAGS, type CacheTag } from "./cache-tags";
import { slugify } from "./utils";
import { ApiError } from "./api";
import type { Role } from "./roles";

export interface ResourceConfig {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  schema: z.ZodType;
  tag?: CacheTag;
  searchFields: string[];
  sort: Record<string, 1 | -1>;
  roles: Role[];
  /** Transform validated input before saving (e.g. hash passwords, derive slugs). */
  prepare?: (input: Record<string, unknown>, existing: Record<string, unknown> | null) => Promise<Record<string, unknown>>;
}

const contentRoles: Role[] = ["owner", "editor"];

export const resources: Record<string, ResourceConfig> = {
  plans: { model: MembershipPlan, schema: planSchema, tag: TAGS.plans, searchFields: ["name", "duration"], sort: { order: 1, createdAt: 1 }, roles: contentRoles },
  trainers: { model: Trainer, schema: trainerSchema, tag: TAGS.trainers, searchFields: ["name", "specialisation"], sort: { order: 1, createdAt: 1 }, roles: contentRoles },
  facilities: { model: Facility, schema: facilitySchema, tag: TAGS.facilities, searchFields: ["title"], sort: { order: 1, createdAt: 1 }, roles: contentRoles },
  gallery: { model: Gallery, schema: gallerySchema, tag: TAGS.gallery, searchFields: ["title", "category", "alt"], sort: { order: 1, createdAt: -1 }, roles: contentRoles },
  testimonials: { model: Testimonial, schema: testimonialSchema, tag: TAGS.testimonials, searchFields: ["name", "quote"], sort: { order: 1, createdAt: -1 }, roles: contentRoles },
  blog: {
    model: BlogPost,
    schema: blogSchema,
    tag: TAGS.blog,
    searchFields: ["title", "category", "excerpt"],
    sort: { createdAt: -1 },
    roles: contentRoles,
    async prepare(input, existing) {
      const slug = (input.slug as string) || slugify(String(input.title));
      if (!slug) throw new ApiError(400, "Please check the highlighted fields", { slug: "Could not generate a slug from the title" });
      const publishedAt = input.published ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt;
      return { ...input, slug, publishedAt };
    },
  },
  users: {
    model: Admin,
    schema: adminUserSchema,
    searchFields: ["name", "email"],
    sort: { createdAt: 1 },
    roles: ["owner"],
    async prepare(input, existing) {
      const { password, ...rest } = input as { password?: string } & Record<string, unknown>;
      if (!existing && !password) throw new ApiError(400, "Please check the highlighted fields", { password: "Password is required for new users" });
      if (password) return { ...rest, passwordHash: await bcrypt.hash(password, 12) };
      return rest;
    },
  },
};

export function getResource(name: string): ResourceConfig {
  const config = resources[name];
  if (!config) throw new ApiError(404, "Unknown resource");
  return config;
}
