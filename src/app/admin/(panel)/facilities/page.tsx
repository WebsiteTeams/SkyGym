"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { Thumb } from "@/components/admin/Thumb";
import { FACILITY_ICONS } from "@/config/constants";

export default function FacilitiesAdminPage() {
  return (
    <ResourceManager
      resource="facilities"
      title="Facilities"
      singular="Facility"
      description="Training zones shown on the Facilities page and homepage."
      defaults={{ title: "", description: "", image: "", icon: "Dumbbell", highlights: [], active: true, order: 0 }}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "icon", label: "Icon", type: "select", options: FACILITY_ICONS, required: true },
        { name: "image", label: "Photo", type: "image" },
        { name: "description", label: "Description", type: "textarea", required: true },
        { name: "highlights", label: "Highlights", type: "list", help: "One per line (e.g. equipment in this zone)" },
        { name: "order", label: "Display order", type: "number" },
        { name: "active", label: "Show on website", type: "boolean" },
      ]}
      columns={[
        { label: "", render: (i) => <Thumb src={i.image} />, className: "w-20" },
        { label: "Title", render: (i) => <span className="font-semibold text-navy">{String(i.title)}</span> },
        { label: "Order", render: (i) => String(i.order) },
      ]}
    />
  );
}
