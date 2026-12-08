"use client";

import { ResourceManager } from "@/components/admin/ResourceManager";
import { Thumb } from "@/components/admin/Thumb";
import { BLOG_CATEGORIES } from "@/config/constants";
import { formatDate } from "@/lib/utils";

export default function BlogAdminPage() {
  return (
    <ResourceManager
      resource="blog"
      title="Blog posts"
      singular="Post"
      toggleField="published"
      description="Articles shown on the Blog page."
      notice={
        <>
          Formatting: separate paragraphs with a blank line. Start a line with <code>## </code> for a heading, <code>- </code> for bullet points,{" "}
          <code>1. </code> for numbered steps and wrap text in <code>**double asterisks**</code> for bold.
        </>
      }
      defaults={{ title: "", slug: "", excerpt: "", content: "", coverImage: "", category: "Training", author: "SKY Gym Team", readMinutes: 4, published: false }}
      fields={[
        { name: "title", label: "Title", type: "text", required: true, full: true },
        { name: "slug", label: "URL slug", type: "text", help: "Leave empty to generate from the title" },
        { name: "category", label: "Category", type: "select", options: BLOG_CATEGORIES, required: true },
        { name: "author", label: "Author", type: "text" },
        { name: "readMinutes", label: "Reading time (minutes)", type: "number" },
        { name: "coverImage", label: "Cover image", type: "image" },
        { name: "excerpt", label: "Summary", type: "textarea", required: true, help: "Shown on the blog list and in search results" },
        { name: "content", label: "Article", type: "longtext", required: true },
        { name: "published", label: "Published", type: "boolean" },
      ]}
      columns={[
        { label: "", render: (i) => <Thumb src={i.coverImage} />, className: "w-20" },
        { label: "Title", render: (i) => <span className="line-clamp-1 font-semibold text-navy">{String(i.title)}</span> },
        { label: "Category", render: (i) => String(i.category) },
        { label: "Published", render: (i) => (i.publishedAt ? formatDate(String(i.publishedAt)) : "—") },
      ]}
    />
  );
}
