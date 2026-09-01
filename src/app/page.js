import BrandHighlights from "@/components/BrandHighlights";
import CategoryShowcase from "@/components/CategoryShowcase";
import FeaturedProducts from "@/components/FeaturedProducts";
import SpecialOffers from "@/components/SpecialOffers";
import Testimonials from "@/components/Testimonials";
import { getAuthSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import Link from "next/link";

// Hero image (replace with your own)
const heroVideo =
  "/From Klickpin.com- Stylish DIY Party Decor Youll Wish You Tried Sooner-pin-id-71213237852994997.mp4"
function ArrowRight() {
  return (
    <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 16 16">
      <path
        d="M2.5 8h10m0 0-4-4m4 4-4 4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default async function Home() {
  const session = await getAuthSession();

  // ✅ Fetch featured products from database
  await connectDB();
  const featuredProducts = await Product.find({ isFeatured: true })
    .limit(3)
    .select("name price images thumbnail slug")
    .lean();

  // Fallback products if no featured products exist
  const products = featuredProducts.length > 0 ? featuredProducts : [];

  return (
    <main className="min-h-screen overflow-hidden bg-white pt-24 text-gray-800 sm:pt-28">
      <section className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-[1440px] flex-col px-5 pb-7 sm:px-8 lg:px-12">
        {/* ===== TOP BAR: Contact + Language ===== */}
        {/* <div className="hidden sm:flex items-center justify-between border-b border-gray-100 py-2.5 text-xs text-gray-400">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors cursor-pointer">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              +12 345 6789 0
            </span>
            <span className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors cursor-pointer">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              support@nova.com
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
              EN <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
            </button>
            <span className="text-gray-300">|</span>
            <button className="hover:text-indigo-600 transition-colors">ID</button>
          </div>
        </div> */}

        {/* ===== HERO GRID ===== */}
        <div className="grid flex-1 items-center gap-8 py-6 lg:grid-cols-2 lg:gap-12 lg:py-10">
          {/* ===== LEFT CONTENT ===== */}
          <div className="relative z-10 max-w-lg lg:pl-4">
            {/* Badge */}
            <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
              <span className="size-2 rounded-full bg-indigo-600 animate-pulse" />
              ✦ Everyday essentials, elevated
            </div>

            {/* Heading */}
            <h1 className="text-5xl font-semibold leading-[0.9] tracking-[-0.06em] sm:text-6xl lg:text-7xl">
              Technology for <br />
              <span className="text-indigo-600">your</span> convenience.
            </h1>

            {/* Description */}
            <p className="mt-5 max-w-sm text-sm leading-6 text-gray-500 sm:text-base">
              Discover clever devices and considered essentials made to make
              your everyday feel effortless.
            </p>

            {/* CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex min-h-11 items-center gap-4 rounded-sm bg-indigo-600 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-opacity hover:opacity-85"
              >
                Shop now <ArrowRight />
              </Link>
              <Link
                href="/shop?category=Electronics"
                className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gray-700 hover:text-indigo-600 transition-colors"
              >
                View electronics
                <span className="h-px w-5 bg-indigo-600 transition-all group-hover:w-8" />
              </Link>
            </div>

            {/* ===== POPULAR SEARCH TAGS ===== */}
            <div className="mt-8">
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400 mb-2.5">
                Popular Search
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Computer Set",
                  "Laptops & Tablets",
                  "Phone & Accessories",
                  "Printer",
                  "Video, Audio, TV",
                  "Home Appliance",
                ].map((tag) => (
                  <Link
                    key={tag}
                    href={`/shop?search=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 text-xs text-gray-500 border border-gray-200 rounded-full hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all duration-200"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-8 grid max-w-sm grid-cols-3 border-t border-gray-100 pt-4 text-[10px] uppercase leading-4 tracking-[0.12em] text-gray-400">
              <span>
                Fast
                <br />
                delivery
              </span>
              <span className="border-l border-gray-100 pl-3">
                Secure
                <br />
                checkout
              </span>
              <span className="border-l border-gray-100 pl-3">
                Curated
                <br />
                quality
              </span>
            </div>
          </div>

          {/* ===== RIGHT COLUMN ===== */}
          <div className="space-y-4">
            {/* Hero Image */}
            <div className="relative min-h-[15rem] sm:min-h-[18rem] lg:min-h-[22rem]">
              <div className="absolute inset-x-0 top-1/2 h-[80%] -translate-y-1/2 bg-indigo-50/60" />
              <div className="absolute left-3 top-3 z-10 flex size-14 items-center justify-center rounded-full border border-indigo-600/40 text-center text-[8px] font-semibold uppercase leading-3 tracking-[0.08em] text-indigo-600 sm:left-5 sm:top-5 sm:size-18 sm:text-[9px]">
                Smart
                <br />
                living
              </div>
              <div className="relative z-[1] flex h-full items-center justify-center overflow-hidden rounded-xl">
                <video
                  src={heroVideo}
                  alt="Nova electronics storefront"
                  className="h-full w-full object-cover object-center"
                  muted
                  loop
                  autoPlay
                />
              </div>
            </div>

            {/* ===== FEATURED PRODUCT CARDS ===== */}
            {/* ===== FEATURED PRODUCT CARDS ===== */}
            {products.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {products.map((product) => {
                  const productId = product._id || product.id;
                  const thumbnail =
                    product.thumbnail || product.images?.[0] || null;
                  const price = product.price || 0;

                  return (
                    <Link
                      key={productId}
                      href={`/product/${productId}`}
                      className="bg-white border border-gray-100 rounded-xl p-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group block"
                    >
                      {/* ✅ Product Image - Now showing full image */}
                      <div className="w-full h-20 bg-gray-50 rounded-lg overflow-hidden mb-2 group-hover:scale-105 transition-transform duration-300">
                        {thumbnail ? (
                          <img
                            src={thumbnail}
                            alt={product.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-3xl bg-indigo-50/50">
                            📦
                          </div>
                        )}
                      </div>

                      {/* Product Name */}
                      <h4 className="text-xs font-medium text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
                        {product.name}
                      </h4>

                      {/* Price */}
                      <p className="text-sm font-bold text-indigo-600">
                        ${price.toFixed(2)}
                      </p>

                      {/* View Details Link */}
                      <div className="mt-1 text-[10px] font-medium text-gray-400 group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                        View details →
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
            {/* Fallback when no featured products exist */}
            {products.length === 0 && (
              <div className="grid grid-cols-3 gap-3">
                {["Electronics", "Fashion", "Books"].map((category) => (
                  <Link
                    key={category}
                    href={`/shop?category=${category}`}
                    className="bg-white border border-gray-100 rounded-xl p-3.5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group block text-center"
                  >
                    <div className="w-full h-14 bg-gray-50 rounded-lg flex items-center justify-center text-3xl mb-2 group-hover:scale-105 transition-transform">
                      {category === "Electronics" && "💻"}
                      {category === "Fashion" && "👕"}
                      {category === "Books" && "📚"}
                    </div>
                    <h4 className="text-xs font-medium text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {category}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Shop now →
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ===== BOTTOM BAR ===== */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-3.5 text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400 sm:text-xs">
          <span>Nova / Minimal technology</span>
          <span className="text-indigo-600">✦</span>
        </div>
      </section>

      <CategoryShowcase />
      <FeaturedProducts />
      <SpecialOffers />
      <BrandHighlights />
      <Testimonials />
    </main>
  );
}
