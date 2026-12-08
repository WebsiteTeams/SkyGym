import type { Metadata } from "next";
import { Images } from "lucide-react";
import { getGallery } from "@/services/content";
import { pageMetadata } from "@/lib/seo";
import { images } from "@/config/images";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { GalleryGrid } from "@/components/sections/GalleryGrid";

export const metadata: Metadata = pageMetadata({
  title: "Gallery",
  description: "Browse photos of SKY Gym's training floor, strength and cardio zones, coaching sessions and community.",
  path: "/gallery",
  image: images.galleryHeader,
});

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="The SKY Gym experience, in pictures."
        intro="Explore our training zones, equipment and the moments that make SKY Gym a great place to train."
        image={images.galleryHeader}
        imageAlt="Rows of dumbbells on a gym rack"
        crumb="Gallery"
      />
      <section className="section">
        <div className="container-x">
          {items.length === 0 ? <EmptyState icon={Images} title="Gallery coming soon" body="New photos are on the way." /> : <GalleryGrid items={items} />}
          <p className="mt-10 text-center text-sm text-muted">
            Member transformation photos are only published with the member&apos;s written consent.
          </p>
        </div>
      </section>
    </>
  );
}
