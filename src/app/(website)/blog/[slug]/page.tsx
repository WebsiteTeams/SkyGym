import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, UserRound } from "lucide-react";
import { getPost, getPosts } from "@/services/content";
import { pageMetadata, jsonLdString } from "@/lib/seo";
import { siteUrl } from "@/lib/env";
import { formatDate } from "@/lib/utils";
import { images } from "@/config/images";
import { SmartImage } from "@/components/common/SmartImage";
import { RichText } from "@/components/common/RichText";
import { PostCard } from "@/components/cards/PostCard";
import { ButtonLink } from "@/components/common/Button";

const PLACEHOLDER = "__no-posts__";

// Published posts are prerendered below. Allowing this segment to block (rather than streaming
// behind a loading boundary) keeps a true HTTP 404 status for unknown slugs.
export const instant = false;

// cacheComponents requires at least one param; a placeholder is used until posts exist.
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };
  return pageMetadata({ title: post.title, description: post.excerpt, path: `/blog/${post.slug}`, image: post.coverImage || images.blogHeader, type: "article" });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();
  const related = all.filter((p) => p.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: post.author },
    mainEntityOfPage: `${siteUrl}/blog/${post.slug}`,
  };

  return (
    <>
      <article>
        <header className="bg-navy pt-20">
          <div className="container-x max-w-4xl py-16 sm:py-20">
            <Link href="/blog" className="flex w-fit items-center gap-2 text-sm font-medium text-white/70 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden /> All articles
            </Link>
            <p className="eyebrow mt-8 mb-4 text-white/80 before:bg-royal">{post.category}</p>
            <h1 className="heading-xl text-white">{post.title}</h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <span className="inline-flex items-center gap-2">
                <UserRound className="size-4" aria-hidden /> {post.author}
              </span>
              {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, { day: "numeric", month: "long", year: "numeric" })}</time>}
              <span className="inline-flex items-center gap-2">
                <Clock className="size-4" aria-hidden /> {post.readMinutes} min read
              </span>
            </div>
          </div>
        </header>
        {post.coverImage && (
          <div className="container-x max-w-5xl">
            <div className="relative -mt-2 aspect-[16/8] overflow-hidden rounded-b-2xl sm:rounded-2xl">
              <SmartImage src={post.coverImage} alt="" fill priority sizes="(min-width: 1024px) 1024px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container-x max-w-3xl py-16 text-[17px]">
          <p className="mb-10 text-xl leading-relaxed text-navy">{post.excerpt}</p>
          <RichText content={post.content} />
          <div className="mt-14 flex flex-col items-start gap-4 rounded-2xl bg-ice p-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-xl font-bold text-navy">Ready to put this into practice?</p>
            <ButtonLink href="/book-trial" arrow>
              Book a free trial
            </ButtonLink>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section border-t border-line bg-mist">
          <div className="container-x">
            <h2 className="heading-lg mb-12">More articles</h2>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    </>
  );
}
