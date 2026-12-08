import { cacheLife } from "next/cache";
import { getSettings } from "@/services/content";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScreenSections } from "@/components/layout/ScreenSections";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { SplashScreen } from "@/components/layout/SplashScreen";
import { ScrollRunner } from "@/components/layout/ScrollRunner";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { GymCursor } from "@/components/layout/GymCursor";
import { jsonLdString, localBusinessJsonLd } from "@/lib/seo";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, year] = await Promise.all([getSettings(), currentYear()]);
  return (
    <>
      <SplashScreen name={settings.businessName || "SKY Gym"} logo={settings.logo} />
      <a href="#main" className="sr-only z-[60] rounded-lg bg-royal px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <Navbar logo={settings.logo} businessName={settings.businessName} phone={settings.phone} />
      {/* overflow-x: clip trims 3D/entrance transforms at the edges without creating a scroll container */}
      <main id="main" className="overflow-x-clip">
        <ScreenSections>{children}</ScreenSections>
      </main>
      <Footer settings={settings} year={year} />
      <SmoothScroll />
      <ScrollRunner />
      <GymCursor />
      <WhatsAppButton number={settings.whatsapp} businessName={settings.businessName} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(localBusinessJsonLd(settings)) }} />
    </>
  );
}
