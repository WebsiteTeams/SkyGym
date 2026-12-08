"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { PostCard } from "@/components/cards/PostCard";
import type { PostSummary } from "@/types";

/** Client-side search and category filter for blog posts. */
export function BlogList({ posts }: { posts: PostSummary[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(posts.map((p) => p.category)))], [posts]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return posts.filter(
      (p) => (cat === "All" || p.category === cat) && (!term || p.title.toLowerCase().includes(term) || p.excerpt.toLowerCase().includes(term)),
    );
  }, [posts, q, cat]);

  return (
    <>
      <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors",
                cat === c ? "border-royal bg-royal text-white" : "border-line text-navy hover:border-royal hover:text-royal",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative block md:w-80">
          <span className="sr-only">Search articles</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" className="field pl-12" />
        </label>
      </div>
      {filtered.length === 0 ? (
        <p className="rounded-2xl bg-mist py-14 text-center">No articles match your search.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </>
  );
}
