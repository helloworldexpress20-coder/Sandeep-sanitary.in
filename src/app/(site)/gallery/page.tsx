import { GalleryGrid } from "@/components/gallery-grid";
import { SectionHeading } from "@/components/section-heading";
import { getGalleryItems } from "@/lib/db";

export const metadata = {
  title: "Shop Gallery",
  description: "View the Sandeep Sanitary shop exterior, interior, sanitaryware, paints, plumbing and lighting photography gallery."
};

export default async function GalleryPage() {
  const items = await getGalleryItems();
  return (
    <>
      <section className="bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="page-container relative">
          <SectionHeading eyebrow="Inside Sandeep Sanitary" title="The real store, shown with care." description="A premium gallery for owner-approved shop and product photography. Decorative imagery is never presented as the actual store." light />
        </div>
      </section>
      <section className="-mt-8 bg-[#f5f8f8] py-20">
        <div className="page-container"><GalleryGrid items={items} /></div>
      </section>
    </>
  );
}
