import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { SmartImage } from "@/components/common/SmartImage";
import { formatDate } from "@/lib/utils";
import type { PostSummary } from "@/types";

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-mist">
        {post.coverImage && (
          <SmartImage
            src={post.coverImage}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
          />
        )}
        <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-royal">{post.category}</span>
      </Link>
      <div className="mt-6 flex items-center gap-3 text-sm text-muted">
        {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden /> {post.readMinutes} min read
        </span>
      </div>
      <h3 className="mt-3 text-xl font-bold leading-snug">
        <Link href={`/blog/${post.slug}`} className="transition-colors hover:text-royal">
          {post.title}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 flex-1 leading-relaxed">{post.excerpt}</p>
      <Link href={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-2 font-semibold text-royal" aria-label={`Read: ${post.title}`}>
        Read article <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </article>
  );
}
