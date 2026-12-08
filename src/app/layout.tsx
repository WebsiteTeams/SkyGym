import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { siteUrl } from "@/lib/env";
import { getSettings } from "@/services/content";
import { BRAND } from "@/config/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-manrope", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const name = s.businessName || BRAND;
  const description =
    s.seo.defaultDescription ||
    "Premium gym with expert personal trainers, modern strength and cardio equipment, flexible memberships and a free trial session.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.seo.defaultTitle || `${name} | Premium Gym, Personal Training & Fitness`, template: `%s | ${name}` },
    description,
    keywords: s.seo.keywords?.split(",").map((k) => k.trim()).filter(Boolean),
    applicationName: name,
    openGraph: { siteName: name, type: "website", locale: "en_IN" },
    formatDetection: { telephone: true, email: true, address: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#2048F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
