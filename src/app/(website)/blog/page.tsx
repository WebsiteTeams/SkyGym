import type { Metadata } from "next";
import { Newspaper } from "lucide-react";
import { getPosts } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { BlogList } from "@/components/sections/BlogList";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description: "Training tips, nutrition advice and gym news from the SKY Gym & Fitness Center team.",
  path: "/blog",
  image: images.blogHeader,
});

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHeader
        eyebrow="Blog"
        title="Training, nutrition & recovery insights."
        intro="Practical advice from our coaches to help you train smarter and get more from every session."
        image={images.blogHeader}
        imageAlt="Dumbbells and resistance band on a wooden floor"
        crumb="Blog"
      />
      <section className="section">
        <div className="container-x">
          {posts.length === 0 ? <EmptyState icon={Newspaper} title="Articles coming soon" body="Our coaches are preparing new articles. Check back soon." /> : <BlogList posts={posts} />}
        </div>
      </section>
    </>
  );
}
