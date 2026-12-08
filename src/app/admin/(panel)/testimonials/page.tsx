"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { StarRating } from "@/components/common/StarRating";

export default function TestimonialsAdminPage() {
  return (
    <ResourceManager
      resource="testimonials"
      title="Testimonials"
      singular="Testimonial"
      description="Member reviews shown on the Testimonials page and homepage."
      notice="Only publish genuine reviews from real members, with their permission. Photos are shown only when photo consent is ticked."
      defaults={{ name: "", role: "", quote: "", rating: 5, image: "", photoConsent: false, featured: false, active: true, order: 0 }}
      fields={[
        { name: "name", label: "Member name", type: "text", required: true, help: "First name and initial is fine" },
        { name: "role", label: "Label", type: "text", placeholder: "e.g. Member since 2024" },
        { name: "rating", label: "Rating", type: "select", options: ["5", "4", "3", "2", "1"], required: true },
        { name: "order", label: "Display order", type: "number" },
        { name: "quote", label: "Review", type: "textarea", required: true },
        { name: "image", label: "Member photo (optional)", type: "image" },
        { name: "photoConsent", label: "Member gave permission to show their photo", type: "boolean" },
        { name: "featured", label: "Feature on homepage first", type: "boolean" },
        { name: "active", label: "Show on website", type: "boolean" },
      ]}
      columns={[
        { label: "Member", render: (i) => <span className="font-semibold text-navy">{String(i.name)}</span> },
        { label: "Rating", render: (i) => <StarRating rating={Number(i.rating)} /> },
        { label: "Review", render: (i) => <span className="line-clamp-1 max-w-md">{String(i.quote)}</span> },
      ]}
    />
  );
}
