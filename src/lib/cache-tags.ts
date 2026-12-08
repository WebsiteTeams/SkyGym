/** Cache tags for public content. Admin mutations revalidate the matching tag. */
export const TAGS = {
  settings: "settings",
  pages: "pages",
  plans: "plans",
  trainers: "trainers",
  facilities: "facilities",
  gallery: "gallery",
  testimonials: "testimonials",
  blog: "blog",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
