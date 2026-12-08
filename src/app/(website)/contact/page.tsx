import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { getPlans, getSettings } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { fullAddress, phoneDigits, safeMapEmbed, whatsappLink } from "@/lib/utils";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { WhatsAppIcon } from "@/components/common/SocialIcons";
import type { ReactNode } from "react";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description: "Contact SKY Gym & Fitness Center for membership enquiries, personal training and free trial bookings.",
  path: "/contact",
  image: images.contactHeader,
});

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-ice text-royal">{icon}</span>
      <div>
        <p className="text-sm font-medium text-muted">{label}</p>
        <div className="mt-0.5 font-semibold text-navy">{children}</div>
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const [settings, plans] = await Promise.all([getSettings(), getPlans()]);
  const address = fullAddress(settings);
  const map = safeMapEmbed(settings.mapEmbedUrl);
  const wa = whatsappLink(settings.whatsapp, `Hi ${settings.businessName}, I have a question.`);

  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="Let's talk about your goals."
        intro="Have a question about memberships, personal training or our facilities? Send us a message and our team will be in touch."
        image={images.contactHeader}
        imageAlt="Gym interior with squat rack and dumbbells"
        crumb="Contact"
      />
      <section className="section">
        <div className="container-x grid gap-14 lg:grid-cols-5 lg:gap-16">
          <div className="space-y-8 lg:col-span-2">
            <Reveal>
              <h2 className="heading-lg">Get in touch</h2>
              <p className="lead mt-4">Reach us directly or send a message — our team will get back to you as soon as possible.</p>
            </Reveal>
            <Reveal delay={0.06} className="space-y-6">
              {settings.phone && (
                <InfoRow icon={<Phone className="size-5" aria-hidden />} label="Call us">
                  <a href={`tel:+${phoneDigits(settings.phone)}`} className="hover:text-royal">
                    {settings.phone}
                  </a>
                </InfoRow>
              )}
              {wa && (
                <InfoRow icon={<WhatsAppIcon className="size-5" />} label="WhatsApp">
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-royal">
                    Chat with us
                  </a>
                </InfoRow>
              )}
              {settings.email && (
                <InfoRow icon={<Mail className="size-5" aria-hidden />} label="Email">
                  <a href={`mailto:${settings.email}`} className="break-all hover:text-royal">
                    {settings.email}
                  </a>
                </InfoRow>
              )}
              {address && (
                <InfoRow icon={<MapPin className="size-5" aria-hidden />} label="Visit us">
                  <address className="not-italic">{address}</address>
                  {settings.mapLink && (
                    <a href={settings.mapLink} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm text-royal">
                      <Navigation className="size-4" aria-hidden /> Get directions
                    </a>
                  )}
                </InfoRow>
              )}
              {settings.openingHours.length > 0 && (
                <InfoRow icon={<Clock className="size-5" aria-hidden />} label="Opening hours">
                  <dl className="space-y-1 font-normal">
                    {settings.openingHours.map((h) => (
                      <div key={h.label} className="flex gap-4">
                        <dt className="min-w-28 text-body">{h.label}</dt>
                        <dd className="font-semibold text-navy">{h.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </InfoRow>
              )}
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-3">
            <div id="enquire" className="scroll-mt-28 rounded-2xl border border-line bg-white p-6 shadow-[0_30px_60px_-30px_rgba(23,28,43,0.25)] sm:p-10">
              <p className="eyebrow mb-3">Membership & general enquiries</p>
              <h2 className="mb-8 font-display text-2xl font-extrabold sm:text-3xl">Send us a message</h2>
              <EnquiryForm planNames={plans.map((p) => p.name)} source="contact" />
            </div>
          </Reveal>
        </div>
      </section>

      {map && (
        <section aria-label="Location map" className="h-[420px] w-full bg-mist">
          <iframe
            src={map}
            title={`Map showing the location of ${settings.businessName}`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
      )}
    </>
  );
}
