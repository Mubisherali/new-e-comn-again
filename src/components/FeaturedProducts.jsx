
import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import FeaturedWishlistButton from "@/components/FeaturedWishlistButton";

export default async function FeaturedProducts() {
  await connectDB();

  const featuredProducts = await Product.find({ isFeatured: true })
    .limit(8)
    .select(
      "name price images thumbnail description category rating numReviews stock variants minPrice maxPrice discount"
    )
    .lean();

  const getPrice = (product) => {
    const variantPrices = (product.variants || [])
      .map((variant) => Number(variant.price))
      .filter((price) => Number.isFinite(price) && price >= 0);

    if (variantPrices.length) {
      return {
        min: Math.min(...variantPrices),
        max: Math.max(...variantPrices),
      };
    }

    const price = Number(product.price) || 0;
    return { min: price, max: price };
  };

  const getStock = (product) => {
    if (product.variants?.length) {
      return product.variants.reduce(
        (total, variant) => total + (Number(variant.stock) || 0),
        0
      );
    }

    return Number(product.stock) || 0;
  };

  const formatPrice = (price) =>
    `$${Number(price).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  if (!featuredProducts.length) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-12">
        <div className="rounded-3xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
          <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
            ✨
          </span>
          <h3 className="text-xl font-semibold text-gray-900">
            Your featured collection is coming soon
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Featured products will appear here once selected from the admin panel.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-[2px] w-7 bg-[#4F39F6]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#4F39F6]">
                The NOVA selection
              </span>
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-gray-950 sm:text-4xl lg:text-[46px]">
              Featured products<span className="text-[#4F39F6]">.</span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-gray-500 sm:text-base">
              Discover standout pieces selected for quality, style and everyday value.
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex w-fit items-center gap-3 border-b border-gray-300 pb-2 text-sm font-semibold text-gray-900 transition-colors hover:border-[#4F39F6] hover:text-[#4F39F6]"
          >
            Explore collection
            <svg
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 12h14m-7-7 7 7-7 7"
              />
            </svg>
          </Link>
        </div>

        {/* Product grid */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-7">
          {featuredProducts.map((product) => {
            const productId = String(product._id);
            const thumbnail = product.thumbnail || product.images?.[0];
            const price = getPrice(product);
            const totalStock = getStock(product);
            const rating = Number(product.rating) || 0;
            const reviews = Number(product.numReviews) || 0;
            const inStock = totalStock > 0;

            return (
              <article key={productId} className="group min-w-0">
                {/* Image */}
                <div className="relative mb-4 aspect-[4/5] overflow-hidden rounded-2xl bg-[#f5f5f8] sm:rounded-3xl">
                  <Link
                    href={`/product/${productId}`}
                    className="absolute inset-0"
                    aria-label={`View ${product.name}`}
                  >
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-contain p-5 transition-transform duration-700 ease-out group-hover:scale-105 sm:p-7"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl text-gray-300">
                        📦
                      </div>
                    )}
                  </Link>

                  {/* Product badge */}
                  <div className="absolute left-3 top-3 z-10 flex flex-col gap-2 sm:left-4 sm:top-4">
                    {!inStock ? (
                      <span className="rounded-full bg-gray-950 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white sm:text-[10px]">
                        Sold out
                      </span>
                    ) : Number(product.discount) > 0 ? (
                      <span className="rounded-full bg-[#4F39F6] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white sm:text-[10px]">
                        {product.discount}% OFF
                      </span>
                    ) : (
                      <span className="rounded-full bg-white/90 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-gray-700 backdrop-blur">
                        Featured
                      </span>
                    )}
                  </div>

                  {/* Wishlist */}
                  <div className="absolute right-3 top-3 z-20 sm:right-4 sm:top-4">
                    <FeaturedWishlistButton productId={productId} />
                  </div>

                  {/* View product hint */}
                  <Link
                    href={`/product/${productId}`}
                    className="absolute bottom-3 left-3 right-3 z-10 hidden translate-y-2 items-center justify-center gap-2 rounded-full bg-white/95 px-4 py-3 text-xs font-semibold text-gray-900 opacity-0 shadow-lg backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
                  >
                    View product
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>

                {/* Product details */}
                <div className="px-0.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="truncate text-[9px] font-bold uppercase tracking-[0.16em] text-gray-400 sm:text-[10px]">
                      {product.category || "Collection"}
                    </p>

                    {rating > 0 && (
                      <div className="flex shrink-0 items-center gap-1 text-[10px] text-gray-500">
                        <span className="text-amber-400">★</span>
                        <span className="font-semibold text-gray-700">
                          {rating.toFixed(1)}
                        </span>
                        <span className="hidden text-gray-400 sm:inline">
                          ({reviews})
                        </span>
                      </div>
                    )}
                  </div>

                  <Link href={`/product/${productId}`}>
                    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-gray-900 transition-colors group-hover:text-[#4F39F6] sm:text-[15px]">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-base font-bold tracking-tight text-gray-950 sm:text-lg">
                      {formatPrice(price.min)}
                    </span>

                    {price.max !== price.min && (
                      <span className="text-xs text-gray-400">
                        – {formatPrice(price.max)}
                      </span>
                    )}
                  </div>

                  {!inStock && (
                    <p className="mt-1 text-[10px] font-medium text-red-500">
                      Currently unavailable
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Bottom link */}
        <div className="mt-12 flex justify-center sm:mt-16">
          <Link
            href="/shop"
            className="inline-flex items-center gap-3 rounded-full bg-[#4F39F6] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4028e8] hover:shadow-xl"
          >
            Shop all products
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 12h14m-7-7 7 7-7 7"
              />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
