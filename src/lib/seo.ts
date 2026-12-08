import type { Metadata } from "next";
import { siteUrl } from "./env";
import { images } from "@/config/images";
import { fullAddress, phoneDigits } from "./utils";
import type { Settings } from "@/types";

/** Per-page metadata with canonical URL and Open Graph / Twitter tags. */
export function pageMetadata({
  title,
  description,
  path,
  image = images.hero,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  const ogImage = image.startsWith("http") ? image.replace("w=2000", "w=1200") : `${siteUrl}${image}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type, images: [{ url: ogImage, width: 1200, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

/** schema.org SportsActivityLocation built only from details the gym has actually entered. */
export function localBusinessJsonLd(s: Settings) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["SportsActivityLocation", "ExerciseGym"],
    "@id": `${siteUrl}/#gym`,
    name: s.businessName,
    url: siteUrl,
    image: s.seo.ogImage || images.hero,
  };
  if (s.seo.defaultDescription) data.description = s.seo.defaultDescription;
  if (s.phone) data.telephone = `+${phoneDigits(s.phone)}`;
  if (s.email) data.email = s.email;
  if (fullAddress(s)) {
    data.address = {
      "@type": "PostalAddress",
      ...(s.address && { streetAddress: s.address }),
      ...(s.city && { addressLocality: s.city }),
      ...(s.region && { addressRegion: s.region }),
      ...(s.postalCode && { postalCode: s.postalCode }),
      ...(s.country && { addressCountry: s.country }),
    };
  }
  if (typeof s.latitude === "number" && typeof s.longitude === "number") {
    data.geo = { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude };
  }
  if (s.mapLink) data.hasMap = s.mapLink;
  const sameAs = [s.social.instagram, s.social.facebook, s.social.youtube].filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}

/** Safely serialises JSON-LD for a <script> tag (prevents `</script>` injection). */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
