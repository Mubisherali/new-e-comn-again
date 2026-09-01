import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

// Category images (Replace with your own images)
const categoryImages = {
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=600&fit=crop&crop=center",
  Clothing: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop&crop=center",
  Books: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&h=600&fit=crop&crop=center",
  "Home & Garden": "https://images.unsplash.com/photo-1618220179428-22790b461013?w=800&h=600&fit=crop&crop=center",
  Beauty: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=600&fit=crop&crop=center",
  Sports: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&h=600&fit=crop&crop=center",
  Toys: "https://images.unsplash.com/photo-1558060370-d6441d64758a?w=800&h=600&fit=crop&crop=center",
  Other: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=600&fit=crop&crop=center",
};

const fallbackImage = "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=600&fit=crop&crop=center";

// Category gradient overlays
const categoryGradients = {
  Electronics: "from-indigo-950/80 via-indigo-900/50 to-indigo-800/20",
  Clothing: "from-pink-950/80 via-pink-900/50 to-pink-800/20",
  Books: "from-amber-950/80 via-amber-900/50 to-amber-800/20",
  "Home & Garden": "from-green-950/80 via-green-900/50 to-green-800/20",
  Beauty: "from-rose-950/80 via-rose-900/50 to-rose-800/20",
  Sports: "from-blue-950/80 via-blue-900/50 to-blue-800/20",
  Toys: "from-yellow-950/80 via-yellow-900/50 to-yellow-800/20",
  Other: "from-gray-950/80 via-gray-900/50 to-gray-800/20",
};

// Category accent colors
const categoryAccents = {
  Electronics: "text-indigo-400",
  Clothing: "text-pink-400",
  Books: "text-amber-400",
  "Home & Garden": "text-green-400",
  Beauty: "text-rose-400",
  Sports: "text-blue-400",
  Toys: "text-yellow-400",
  Other: "text-gray-400",
};

export default async function CategoryShowcase() {
  await connectDB();

  const categoriesData = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const categories = categoriesData.map((item) => ({
    name: item._id || "Other",
    count: item.count,
    image: categoryImages[item._id] || fallbackImage,
    gradient: categoryGradients[item._id] || categoryGradients.Other,
    accent: categoryAccents[item._id] || categoryAccents.Other,
  }));

  if (categories.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16">
        <div className="text-center py-16 bg-gray-50 rounded-3xl">
          <p className="text-gray-500">No categories available yet.</p>
          <p className="text-sm text-gray-400 mt-1">Add some products to see categories here.</p>
        </div>
      </section>
    );
  }

  // Featured category (first one gets larger)
  const featuredCategory = categories[0];
  const remainingCategories = categories.slice(1);

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
            ✦ Collections
          </span>
          <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-gray-900 mt-1">
            Explore Our <span className="font-semibold text-indigo-600">Categories</span>
          </h2>
        </div>
        <Link
          href="/shop"
          className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors group"
        >
          Browse All
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* Featured Category - Large */}
      <Link
        href={`/shop?category=${encodeURIComponent(featuredCategory.name)}`}
        className="group relative overflow-hidden rounded-3xl aspect-[16/6] sm:aspect-[16/5] mb-4 bg-gray-900 hover:shadow-2xl transition-all duration-500 block"
      >
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
          style={{ backgroundImage: `url(${featuredCategory.image})` }}
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${featuredCategory.gradient}`} />
        
        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-start justify-center p-8 sm:p-12">
          <span className={`text-sm font-semibold uppercase tracking-[0.2em] ${featuredCategory.accent}`}>
            Featured
          </span>
          <h3 className="text-3xl sm:text-5xl font-bold text-white mt-2 tracking-tight">
            {featuredCategory.name}
          </h3>
          <p className="text-white/70 text-sm sm:text-base mt-1">
            {featuredCategory.count} products available
          </p>
          <div className="mt-4 flex items-center gap-2 text-white/80 group-hover:text-white transition-colors">
            <span className="text-sm font-medium">Shop Collection</span>
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </div>
        </div>

        {/* Decorative border */}
        <div className="absolute inset-3 rounded-2xl border border-white/0 group-hover:border-white/10 transition-all duration-500 pointer-events-none" />
      </Link>

      {/* Remaining Categories - Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {remainingCategories.map((category) => (
          <Link
            key={category.name}
            href={`/shop?category=${encodeURIComponent(category.name)}`}
            className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-gray-200 hover:shadow-xl transition-all duration-500 block"
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: `url(${category.image})` }}
            />
            <div className={`absolute inset-0 bg-gradient-to-t ${category.gradient} transition-opacity duration-300`} />

            {/* Category name with count */}
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <h4 className="text-sm sm:text-base font-semibold tracking-tight group-hover:scale-105 transition-transform origin-bottom-left">
                {category.name}
              </h4>
              <p className="text-xs text-white/60">
                {category.count} items
              </p>
            </div>

            {/* Hover overlay with "Shop" button */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/40">
              <span className="px-4 py-2 text-xs font-medium text-white border border-white/30 rounded-full backdrop-blur-sm bg-white/10 hover:bg-white/20 transition-colors">
                Shop Now →
              </span>
            </div>

            <div className="absolute inset-2 rounded-xl border border-white/0 group-hover:border-white/10 transition-all duration-500 pointer-events-none" />
          </Link>
        ))}
      </div>

      {/* Bottom Stats */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-gray-100">
        <div className="flex items-center gap-6 text-sm text-gray-500">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-indigo-600" />
            {categories.length} Categories
          </span>
          <span className="hidden sm:inline text-gray-300">|</span>
          <span className="hidden sm:inline">
            {categories.reduce((acc, cat) => acc + cat.count, 0)} Total Products
          </span>
        </div>
        <Link
          href="/shop"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1 group sm:hidden"
        >
          Browse All
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </Link>
        <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400">
          <span className="size-1.5 rounded-full bg-gray-300" />
          <span className="size-1.5 rounded-full bg-indigo-600" />
          <span className="size-1.5 rounded-full bg-gray-300" />
        </div>
      </div>
    </section>
  );
}