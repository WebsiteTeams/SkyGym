import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPrice(price: number | null | undefined, currency = "INR") {
  if (price === null || price === undefined) return null;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(price);
  } catch {
    return `${currency} ${price.toLocaleString("en-IN")}`;
  }
}

export function formatDate(value: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", opts).format(d);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Digits only, for tel: and wa.me links. */
export function phoneDigits(phone?: string) {
  return (phone || "").replace(/[^\d]/g, "");
}

export function whatsappLink(number?: string, text?: string) {
  const digits = phoneDigits(number);
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function fullAddress(s: { address?: string; city?: string; region?: string; postalCode?: string; country?: string }) {
  return [s.address, s.city, s.region, s.postalCode, s.country].filter(Boolean).join(", ");
}

/** Only allow embeddable Google Maps URLs inside the contact page iframe. */
export function safeMapEmbed(url?: string) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const okHost = u.hostname === "www.google.com" || u.hostname === "maps.google.com";
    return okHost && u.pathname.startsWith("/maps") && u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
