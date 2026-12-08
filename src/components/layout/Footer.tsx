import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { footerExplore, footerTraining } from "@/config/site";
import { fullAddress, phoneDigits } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";
import { ButtonLink } from "@/components/common/Button";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/common/SocialIcons";
import type { Settings } from "@/types";

export function Footer({ settings, year }: { settings: Settings; year: number }) {
  const address = fullAddress(settings);
  const socials = [
    { href: settings.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((s) => s.href);
  const hasContact = settings.phone || settings.email || address;

  return (
    <footer className="relative isolate overflow-hidden bg-navy text-white/70">
      {/* Outline wordmark sits behind the columns as texture rather than taking its own row */}
      <p
        aria-hidden
        className="pointer-events-none absolute right-10 bottom-14 -z-10 translate-x-[4%] translate-y-[22%] font-display text-[20vw] leading-none font-extrabold whitespace-nowrap tracking-tighter text-transparent select-none [-webkit-text-stroke:1px_rgba(255,255,255,0.07)] sm:bottom-12 lg:text-[8rem]"
      >
        SKY GYM
      </p>
      <div className="container-x grid grid-cols-2 gap-x-8 gap-y-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="col-span-2 lg:col-span-4">
          <Logo light logo={settings.logo} name={settings.businessName} />
          <p className="mt-5 max-w-sm leading-relaxed">
            {settings.tagline ||
              "A premium training space with expert coaching, modern equipment and a community that helps you stay consistent."}
          </p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${settings.businessName} on ${label}`}
                    className="inline-flex size-11 items-center justify-center rounded-lg border border-white/15 text-white transition-colors hover:border-royal hover:bg-royal"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <ButtonLink href="/book-trial" size="sm" arrow className="mt-7">
            Book a free trial
          </ButtonLink>
        </div>

        <FooterLinks title="Explore" links={footerExplore} className="col-span-1 lg:col-span-2" />
        <FooterLinks title="Training" links={footerTraining} className="col-span-1 lg:col-span-2" />

        <div className="col-span-2 lg:col-span-4">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">Visit & Contact</h2>
          <ul className="mt-5 space-y-4">
            {address && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
                <address className="not-italic">{address}</address>
              </li>
            )}
            {settings.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
                <a href={`tel:+${phoneDigits(settings.phone)}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-5 shrink-0 text-royal" aria-hidden />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-white">
                  {settings.email}
                </a>
              </li>
            )}
            {!hasContact && (
              <li>
                <Link href="/contact" className="font-medium text-white hover:text-royal">
                  Send us a message →
                </Link>
              </li>
            )}
          </ul>
          {settings.openingHours.length > 0 && (
            <div className="mt-8">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Clock className="size-4 text-royal" aria-hidden /> Opening hours
              </h3>
              <dl className="mt-3 space-y-1.5 text-sm">
                {settings.openingHours.map((h) => (
                  <div key={h.label} className="flex justify-between gap-6 border-b border-white/10 pb-1.5">
                    <dt>{h.label}</dt>
                    <dd className="text-white">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-3 py-5 text-sm sm:flex-row sm:items-center">
          <p>
            © {year} {settings.businessName}. All rights reserved.
          </p>
          <ul className="flex gap-6">
            <li>
              <Link href="/privacy-policy" className="hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterLinks({ title, links, className }: { title: string; links: readonly { label: string; href: string }[]; className?: string }) {
  return (
    <div className={className}>
      <h2 className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">{title}</h2>
      <ul className="mt-5 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
