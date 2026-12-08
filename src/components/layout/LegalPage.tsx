import type { ReactNode } from "react";
import { images } from "@/config/images";
import { legalUpdated } from "@/config/site";
import { PageHeader } from "./PageHeader";

export function LegalPage({ title, crumb, children }: { title: string; crumb: string; children: ReactNode }) {
  return (
    <>
      <PageHeader title={title} intro={`Last updated: ${legalUpdated}`} image={images.pageHeader} imageAlt="" crumb={crumb} />
      <section className="section">
        <div className="container-x max-w-3xl text-[17px]">
          <div className="prose-sky">{children}</div>
        </div>
      </section>
    </>
  );
}
