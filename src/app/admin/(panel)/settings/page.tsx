"use client";

import { PageTitle, useAdminUser } from "@/components/admin/ui";
import { SingletonForm } from "@/components/admin/SingletonForm";

export default function SettingsPage() {
  const me = useAdminUser();
  if (me && me.role !== "owner") return <p className="text-body">Only owners can change site settings.</p>;
  return (
    <>
      <PageTitle title="Settings" description="Business details used across the website, footer, contact page and search engine data." />
      <SingletonForm
        url="/api/admin/settings"
        sections={[
          {
            title: "Business",
            fields: [
              { name: "businessName", label: "Business name", type: "text", required: true },
              { name: "tagline", label: "Footer description", type: "text", full: true },
              { name: "logo", label: "Logo (optional)", type: "image", help: "Leave empty to use the built-in SKY GYM wordmark" },
            ],
          },
          {
            title: "Contact details",
            description: "Only the details you enter are shown on the website. Empty fields are hidden.",
            fields: [
              { name: "phone", label: "Phone", type: "text", placeholder: "+91 …" },
              { name: "whatsapp", label: "WhatsApp number", type: "text", placeholder: "Include country code", help: "Enables the floating WhatsApp button" },
              { name: "email", label: "Email", type: "email" },
            ],
          },
          {
            title: "Address & map",
            fields: [
              { name: "address", label: "Street address", type: "text", full: true },
              { name: "city", label: "City", type: "text" },
              { name: "region", label: "State / region", type: "text" },
              { name: "postalCode", label: "Postal code", type: "text" },
              { name: "country", label: "Country", type: "text" },
              { name: "mapEmbedUrl", label: "Google Maps embed URL", type: "url", full: true, help: "Google Maps → Share → Embed a map → copy the src=\"…\" link" },
              { name: "mapLink", label: "Google Maps directions link", type: "url", full: true },
              { name: "latitude", label: "Latitude", type: "number", nullable: true, help: "Optional, for search engines" },
              { name: "longitude", label: "Longitude", type: "number", nullable: true },
            ],
          },
          { title: "Opening hours", fields: [{ name: "openingHours", label: "Hours", type: "hours" }] },
          {
            title: "Social media",
            fields: [
              { name: "social.instagram", label: "Instagram", type: "url", placeholder: "https://instagram.com/…" },
              { name: "social.facebook", label: "Facebook", type: "url", placeholder: "https://facebook.com/…" },
              { name: "social.youtube", label: "YouTube", type: "url", placeholder: "https://youtube.com/…" },
            ],
          },
          {
            title: "SEO",
            description: "Default title and description used by search engines and when links are shared.",
            fields: [
              { name: "seo.defaultTitle", label: "Default page title", type: "text", full: true },
              { name: "seo.defaultDescription", label: "Meta description", type: "textarea", help: "Around 150–160 characters" },
              { name: "seo.keywords", label: "Keywords", type: "text", full: true, help: "Comma separated, e.g. gym in [city], personal trainer [city]" },
              { name: "seo.ogImage", label: "Social sharing image", type: "image" },
            ],
          },
        ]}
      />
    </>
  );
}
