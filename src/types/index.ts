/** Plain, serialisable shapes passed from the server to UI components. */

export interface OpeningHour {
  label: string;
  hours: string;
}

export interface Settings {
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
  openingHours: OpeningHour[];
  social: { instagram?: string; facebook?: string; youtube?: string };
  seo: { defaultTitle?: string; defaultDescription?: string; ogImage?: string; keywords?: string };
}

export interface Plan {
  id: string;
  name: string;
  duration: string;
  price: number | null;
  currency: string;
  priceNote?: string;
  description?: string;
  benefits: string[];
  featured: boolean;
}

export interface TrainerItem {
  id: string;
  name: string;
  specialisation: string;
  experience?: string;
  qualifications: string[];
  bio?: string;
  image?: string;
  instagram?: string;
}

export interface FacilityItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  icon?: string;
  highlights: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  afterImage?: string;
  category: string;
  alt: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role?: string;
  quote: string;
  rating: number;
  image?: string;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  category: string;
  author: string;
  readMinutes: number;
  publishedAt: string | null;
}

export interface Post extends PostSummary {
  content: string;
}

export interface HomeContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  introEyebrow: string;
  introTitle: string;
  introBody: string;
  introImage: string;
  missionTitle: string;
  missionBody: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface AboutContent {
  title: string;
  intro: string;
  story: string;
  storyImage: string;
  mission: string;
  vision: string;
  values: { title: string; body: string }[];
}

export type ApiResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string> };
