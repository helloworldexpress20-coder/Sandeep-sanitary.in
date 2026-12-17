import { CategoryCard } from "@/components/category-card";
import { SectionHeading } from "@/components/section-heading";
import { getCategories } from "@/lib/db";

export const metadata = {
  title: "Product Categories",
  description: "Browse sanitaryware, bathroom fittings, plumbing materials, water storage, paints, electrical and home improvement categories at Sandeep Sanitary."
};

export default async function CategoriesPage() {
  const categories = await getCategories(null);
  return (
    <>
      <section className="bg-navy py-24 text-white">
        <div className="grid-lines absolute inset-0" />
        <div className="page-container relative">
          <SectionHeading eyebrow="Shop by category" title="From sanitaryware to the finishing touch." description="Explore the main product families available through Sandeep Sanitary. Add unlimited verified categories through the admin dashboard." light />
        </div>
      </section>
      <section className="-mt-10 bg-[#f5f8f8] py-20">
        <div className="page-container">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => <CategoryCard key={category.id} category={category} index={index} />)}
          </div>
        </div>
      </section>
    </>
  );
}
