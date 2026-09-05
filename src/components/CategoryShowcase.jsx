import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

const categoryImages = {
  Electronics:
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000&h=800&fit=crop&crop=center",

  Clothing:
    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1000&h=800&fit=crop&crop=center",

  Books:
    "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=1000&h=800&fit=crop&crop=center",

  "Home & Garden":
    "https://images.unsplash.com/photo-1618220179428-22790b461013?w=1000&h=800&fit=crop&crop=center",

  Beauty:
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1000&h=800&fit=crop&crop=center",

  Sports:
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1000&h=800&fit=crop&crop=center",

  Toys:
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dG95c3xlbnwwfDB8MHx8fDA%3D?w=1000&h=800&fit=crop&crop=center",

  Other:
    "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1000&h=800&fit=crop&crop=center",
};

const fallbackImage =
  "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1000&h=800&fit=crop&crop=center";

const categoryLabels = {
  Electronics: "Smart technology & devices",
  Clothing: "Style for every occasion",
  Books: "Stories worth discovering",
  "Home & Garden": "Make your space yours",
  Beauty: "Beauty & personal care",
  Sports: "Gear for active living",
  Toys: "Fun for every age",
  Other: "More products to explore",
};

const categoryNumbers = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
];

function ArrowIcon({ className = "" }) {
  return (
    <svg
      className={`h-4 w-4 ${className}`}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 8h10m0 0-4-4m4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function CategoryShowcase() {
  await connectDB();

  const categoriesData = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        count: {
          $sum: 1,
        },
      },
    },
    {
      $sort: {
        count: -1,
      },
    },
  ]);

  const categories = categoriesData.map((item, index) => {
    const name = item._id || "Other";

    return {
      name,
      count: item.count,
      image: categoryImages[name] || fallbackImage,
      description:
        categoryLabels[name] || "Explore our collection",
      number: categoryNumbers[index] || String(index + 1).padStart(2, "0"),
    };
  });

  if (categories.length === 0) {
    return (
      <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="rounded-3xl bg-[#f5f5f7] px-6 py-20 text-center">
          <p className="text-sm font-medium text-gray-500">
            No categories available yet.
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Add some products to see categories here.
          </p>
        </div>
      </section>
    );
  }

  const featuredCategory = categories[0];
  const remainingCategories = categories.slice(1);

  const totalProducts = categories.reduce(
    (total, category) => total + category.count,
    0
  );

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">

      {/* =====================================================
          SECTION HEADER
      ====================================================== */}

      <div className="mb-10 flex items-end justify-between gap-6 sm:mb-12">

        <div>

          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-600 sm:text-xs">
              Shop by category
            </span>
          </div>

          <h2 className="max-w-xl text-3xl font-light tracking-[-0.035em] text-gray-900 sm:text-4xl lg:text-5xl">
            Find what fits
            <br className="sm:hidden" />{" "}
            <span className="font-semibold">
              your lifestyle.
            </span>
          </h2>

        </div>


        {/* Desktop browse link */}

        <Link
          href="/shop"
          className="group hidden items-center gap-2 pb-1 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 transition-colors hover:text-indigo-600 sm:flex"
        >
          Browse all

          <ArrowIcon className="transition-transform duration-200 group-hover:translate-x-1" />
        </Link>

      </div>


      {/* =====================================================
          FEATURED CATEGORY
      ====================================================== */}

      <Link
        href={`/shop?category=${encodeURIComponent(
          featuredCategory.name
        )}`}
        className="
          group
          relative
          mb-5
          block
          overflow-hidden
          rounded-[24px]
          bg-gray-900
          sm:rounded-[28px]
        "
      >

        <div className="relative aspect-[1.35/1] sm:aspect-[2.5/1] lg:aspect-[3.1/1]">

          {/* Image */}

          <img
            src={featuredCategory.image}
            alt={featuredCategory.name}
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
              transition-transform
              duration-700
              ease-out
              group-hover:scale-[1.04]
            "
          />


          {/* Dark overlay */}

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />


          {/* Subtle indigo overlay */}

          <div className="absolute inset-0 bg-gradient-to-r from-indigo-950/25 to-transparent" />


          {/* Content */}

          <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-9 lg:p-12">

            {/* Top */}

            <div className="flex items-start justify-between">

              <div className="flex items-center gap-3">

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 text-[9px] font-semibold text-white backdrop-blur-sm">
                  {featuredCategory.number}
                </span>

                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60 sm:text-[10px]">
                  Featured collection
                </span>

              </div>


              <span className="hidden rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-medium text-white/80 backdrop-blur-sm sm:block">
                {featuredCategory.count} products
              </span>

            </div>


            {/* Bottom */}

            <div className="max-w-xl">

              <p className="mb-2 text-xs font-medium text-white/60">
                {featuredCategory.description}
              </p>

              <h3 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
                {featuredCategory.name}
              </h3>


              <div className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.12em] text-white">

                <span>
                  Explore collection
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-900 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowIcon />
                </span>

              </div>

            </div>

          </div>


          {/* Border */}

          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-white/0 transition-colors duration-500 group-hover:border-white/15 sm:inset-4 sm:rounded-[22px]" />

        </div>

      </Link>


      {/* =====================================================
          MOBILE FEATURED COUNT
      ====================================================== */}

      <div className="mb-6 flex items-center justify-between sm:hidden">

        <span className="text-[10px] uppercase tracking-[0.15em] text-gray-400">
          {categories.length} categories
        </span>

        <span className="text-[10px] uppercase tracking-[0.15em] text-gray-400">
          {totalProducts} products
        </span>

      </div>


      {/* =====================================================
          CATEGORY GRID
      ====================================================== */}

      {remainingCategories.length > 0 && (

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

          {remainingCategories.map((category) => (

            <Link
              key={category.name}
              href={`/shop?category=${encodeURIComponent(
                category.name
              )}`}
              className="
                group
                relative
                flex
                min-h-[130px]
                overflow-hidden
                rounded-2xl
                border
                border-gray-100
                bg-[#f7f7f8]
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-gray-200
                hover:shadow-lg
              "
            >

              {/* Image */}

              <div className="absolute right-0 top-0 h-full w-[42%] overflow-hidden">

                <img
                  src={category.image}
                  alt={category.name}
                  className="
                    h-full
                    w-full
                    object-cover
                    opacity-90
                    transition-transform
                    duration-500
                    group-hover:scale-105
                  "
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#f7f7f8] via-[#f7f7f8]/40 to-transparent" />

              </div>


              {/* Content */}

              <div className="relative z-10 flex w-[65%] flex-col justify-between p-5">

                <div>

                  <div className="mb-3 flex items-center gap-2">

                    <span className="text-[9px] font-semibold tracking-[0.12em] text-gray-300">
                      {category.number}
                    </span>

                    <span className="h-px w-5 bg-indigo-200" />

                  </div>


                  <h4 className="text-base font-semibold tracking-tight text-gray-900 transition-colors group-hover:text-indigo-600 sm:text-lg">
                    {category.name}
                  </h4>

                  <p className="mt-1 line-clamp-1 text-[10px] text-gray-400 sm:text-xs">
                    {category.description}
                  </p>

                </div>


                <div className="mt-4 flex items-center justify-between">

                  <span className="text-[10px] font-medium text-gray-400">
                    {category.count}{" "}
                    {category.count === 1 ? "product" : "products"}
                  </span>


                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition-all duration-300 group-hover:border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white">

                    <ArrowIcon className="h-3.5 w-3.5" />

                  </span>

                </div>

              </div>

            </Link>

          ))}

        </div>

      )}


      {/* =====================================================
          BOTTOM INFORMATION BAR
      ====================================================== */}

      <div className="mt-10 flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-5">

          <div className="flex items-center gap-2">

            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />

            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-gray-400">
              {categories.length} Categories
            </span>

          </div>


          <span className="hidden h-3 w-px bg-gray-200 sm:block" />


          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-gray-400">
            {totalProducts} Total Products
          </span>

        </div>


        {/* Mobile browse */}

        <Link
          href="/shop"
          className="group flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-indigo-600 sm:hidden"
        >
          Browse all

          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>


        {/* Desktop decorative indicator */}

        <div className="hidden items-center gap-1.5 sm:flex">

          <span className="h-1.5 w-1.5 rounded-full bg-gray-200" />

          <span className="h-1.5 w-5 rounded-full bg-indigo-600" />

          <span className="h-1.5 w-1.5 rounded-full bg-gray-200" />

        </div>

      </div>

    </section>
  );
}