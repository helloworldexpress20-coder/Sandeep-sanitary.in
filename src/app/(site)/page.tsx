import { Hero } from "@/components/hero";
import { IntroLoader } from "@/components/intro-loader";
import {
  AuthenticitySection,
  BestSellers,
  HomeCategories,
  HomeProducts,
  NewArrivals,
  ServiceStrip,
  StorePreview,
  VerifiedBrands,
  WhyChooseUs
} from "@/components/home-sections";
import { OfferBanner } from "@/components/offer-banner";
import { getBestSellingProducts, getBrands, getCategories, getProducts, getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, categories, products, newArrivals, bestSellers, brands] = await Promise.all([
    getSettings(),
    getCategories(null),
    getProducts({ featured: true, limit: 6 }),
    getProducts({ sort: "newest", limit: 4 }),
    getBestSellingProducts(4),
    getBrands()
  ]);
  const verifiedBrands = brands.filter((brand) => brand.isVerified);

  return (
    <>
      <IntroLoader />
      <Hero settings={settings} />
      <ServiceStrip />
      <HomeCategories categories={categories} />
      <OfferBanner settings={settings} />
      <HomeProducts products={products} settings={settings} />
      <NewArrivals products={newArrivals} />
      <BestSellers products={bestSellers} />
      <VerifiedBrands brands={verifiedBrands} />
      <WhyChooseUs />
      <StorePreview settings={settings} />
      <AuthenticitySection />
    </>
  );
}
