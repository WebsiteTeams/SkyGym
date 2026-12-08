"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { Thumb } from "@/components/admin/Thumb";

export default function TrainersAdminPage() {
  return (
    <ResourceManager
      resource="trainers"
      title="Trainers"
      singular="Trainer"
      description="Coach profiles shown on the Trainers page, About page and homepage."
      notice="Use real coach details and professional photos only, with each trainer's permission."
      defaults={{ name: "", specialisation: "", experience: "", qualifications: [], bio: "", image: "", instagram: "", active: true, order: 0 }}
      fields={[
        { name: "name", label: "Full name", type: "text", required: true },
        { name: "specialisation", label: "Specialisation", type: "text", required: true, placeholder: "e.g. Strength & Conditioning" },
        { name: "experience", label: "Experience", type: "text", placeholder: "e.g. 8+ years" },
        { name: "order", label: "Display order", type: "number" },
        { name: "image", label: "Photo", type: "image" },
        { name: "bio", label: "Short introduction", type: "textarea" },
        { name: "qualifications", label: "Qualifications & certifications", type: "list", help: "One per line" },
        { name: "instagram", label: "Instagram URL", type: "url", placeholder: "https://instagram.com/…", full: true },
        { name: "active", label: "Show on website", type: "boolean" },
      ]}
      columns={[
        { label: "", render: (i) => <Thumb src={i.image} round />, className: "w-14" },
        { label: "Name", render: (i) => <span className="font-semibold text-navy">{String(i.name)}</span> },
        { label: "Specialisation", render: (i) => String(i.specialisation) },
        { label: "Experience", render: (i) => String(i.experience || "—") },
      ]}
    />
  );
}
