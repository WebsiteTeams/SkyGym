"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PageTitle } from "@/components/admin/ui";
import { SingletonForm, type Section } from "@/components/admin/SingletonForm";

const home: Section[] = [
  {
    title: "Hero",
    description: "The first thing visitors see. End the first sentence with a full stop to colour the second line blue.",
    fields: [
      { name: "heroEyebrow", label: "Small label", type: "text" },
      { name: "heroTitle", label: "Headline", type: "text", required: true },
      { name: "heroSubtitle", label: "Supporting text", type: "textarea" },
      { name: "heroImage", label: "Hero image", type: "image", required: true },
    ],
  },
  {
    title: "Introduction",
    fields: [
      { name: "introEyebrow", label: "Small label", type: "text" },
      { name: "introTitle", label: "Heading", type: "text", full: true },
      { name: "introBody", label: "Text", type: "textarea" },
      { name: "introImage", label: "Image", type: "image", required: true },
      { name: "missionTitle", label: "Mission heading", type: "text" },
      { name: "missionBody", label: "Mission text", type: "textarea" },
    ],
  },
  {
    title: "Free trial call-to-action",
    fields: [
      { name: "ctaTitle", label: "Headline", type: "text", full: true },
      { name: "ctaSubtitle", label: "Text", type: "textarea" },
    ],
  },
];

const about: Section[] = [
  {
    title: "Header & story",
    fields: [
      { name: "title", label: "Page headline", type: "text", full: true },
      { name: "intro", label: "Introduction", type: "textarea" },
      { name: "story", label: "Our story", type: "textarea" },
      { name: "storyImage", label: "Story image", type: "image", required: true },
    ],
  },
  {
    title: "Mission & vision",
    fields: [
      { name: "mission", label: "Mission", type: "textarea" },
      { name: "vision", label: "Vision", type: "textarea" },
    ],
  },
  { title: "Values", fields: [{ name: "values", label: "Values", type: "pairs" }] },
];

export default function ContentPage() {
  const [tab, setTab] = useState<"home" | "about">("home");
  return (
    <>
      <PageTitle title="Home & About content" description="Edit the text and images on the homepage and About page." />
      <div className="mb-6 inline-flex rounded-lg border border-line bg-white p-1">
        {(["home", "about"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn("rounded-md px-4 py-2 text-sm font-semibold capitalize", tab === t ? "bg-navy text-white" : "text-body hover:text-navy")}
          >
            {t === "home" ? "Homepage" : "About page"}
          </button>
        ))}
      </div>
      <SingletonForm key={tab} url={`/api/admin/pages/${tab}`} sections={tab === "home" ? home : about} />
    </>
  );
}
