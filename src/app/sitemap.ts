import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { getPosts } from "@/services/content";

const staticRoutes: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, freq: "weekly" },
  { path: "/memberships", priority: 0.9, freq: "weekly" },
  { path: "/book-trial", priority: 0.9, freq: "monthly" },
  { path: "/about", priority: 0.8, freq: "monthly" },
  { path: "/facilities", priority: 0.8, freq: "monthly" },
  { path: "/trainers", priority: 0.8, freq: "monthly" },
  { path: "/programs", priority: 0.7, freq: "monthly" },
  { path: "/nutrition", priority: 0.6, freq: "monthly" },
  { path: "/gallery", priority: 0.6, freq: "monthly" },
  { path: "/testimonials", priority: 0.6, freq: "monthly" },
  { path: "/blog", priority: 0.7, freq: "weekly" },
  { path: "/contact", priority: 0.8, freq: "yearly" },
  { path: "/privacy-policy", priority: 0.2, freq: "yearly" },
  { path: "/terms", priority: 0.2, freq: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    ...staticRoutes.map((r) => ({ url: `${siteUrl}${r.path}`, changeFrequency: r.freq, priority: r.priority })),
    ...posts.map((p) => ({
      url: `${siteUrl}/blog/${p.slug}`,
      lastModified: p.publishedAt ? new Date(p.publishedAt) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
