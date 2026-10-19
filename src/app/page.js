'i'
import BrandHighlights from "@/components/BrandHighlights";
import CategoryShowcase from "@/components/CategoryShowcase";
import FeaturedProducts from "@/components/FeaturedProducts";
import SpecialOffers from "@/components/SpecialOffers";
import Testimonials from "@/components/Testimonials";
import HeroSection from "@/components/HeroSection";

import { getAuthSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export default async function Home() {
  const session = await getAuthSession();

  await connectDB();

  const allFeatured = await Product.find({
    isFeatured: true,
  })
    .select("name price minPrice maxPrice discount images thumbnail slug")
    .lean();
;

  // ✅ Shuffle them randomly
  const shuffled = allFeatured.sort(() => 0.5 - Math.random());
  
  // ✅ Take the top 3 random ones
  const products = shuffled.slice(0, 3);

  return (
    <main className="min-h-screen overflow-hidden bg-white pt-24 text-gray-800 sm:pt-28">

      {/* NEW E-COMMERCE HERO */}
      <HeroSection
        products={JSON.parse(JSON.stringify(products))}
      />

      {/* EXISTING SECTIONS */}
      <CategoryShowcase />

      <FeaturedProducts />

      <SpecialOffers />

      <BrandHighlights />

      <Testimonials />

    </main>
  );
}