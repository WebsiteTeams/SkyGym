"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { Thumb } from "@/components/admin/Thumb";
import { GALLERY_CATEGORIES } from "@/config/constants";

export default function GalleryAdminPage() {
  return (
    <ResourceManager
      resource="gallery"
      title="Gallery"
      singular="Image"
      description="Photos shown in the filterable gallery on the website."
      notice={
        <>
          <strong>Transformations</strong> (before & after) require the member&apos;s written consent — they will not be shown until consent is confirmed. Starter
          images are licensed stock photos; replace them with the gym&apos;s own photography when available.
        </>
      }
      defaults={{ title: "", image: "", afterImage: "", category: "Gym Floor", alt: "", consentConfirmed: false, active: true, order: 0 }}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "category", label: "Category", type: "select", options: GALLERY_CATEGORIES, required: true },
        { name: "image", label: "Image (or “before” image)", type: "image", required: true },
        { name: "afterImage", label: "“After” image (transformations only)", type: "image" },
        { name: "alt", label: "Image description (alt text)", type: "text", required: true, full: true, help: "Describe what is in the photo for screen readers and SEO" },
        { name: "order", label: "Display order", type: "number" },
        { name: "consentConfirmed", label: "Member consent confirmed", type: "boolean", help: "Required for transformation photos" },
        { name: "active", label: "Show on website", type: "boolean" },
      ]}
      columns={[
        { label: "", render: (i) => <Thumb src={i.image} />, className: "w-20" },
        { label: "Title", render: (i) => <span className="font-semibold text-navy">{String(i.title)}</span> },
        { label: "Category", render: (i) => String(i.category) },
      ]}
    />
  );
}
