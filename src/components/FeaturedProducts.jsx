import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export default async function FeaturedProducts() {
  await connectDB();

  const featuredProducts = await Product.find({ isFeatured: true })
    .limit(8)
    .select(
      "name price images thumbnail description category rating numReviews stock variants minPrice maxPrice discount"
    )
    .lean();

  if (featuredProducts.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">
        <div className="rounded-[2rem] border border-gray-100 bg-gray-50/70 px-6 py-20 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-3xl">
            ✨
          </div>
          <h3 className="text-xl font-semibold text-gray-900">
            No featured products yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Mark products as featured from your admin panel.
          </p>
        </div>
      </section>
    );
  }

  const getProductPrice = (product) => {
    if (product.variants && product.variants.length > 0) {
      const prices = product.variants
        .map((variant) => Number(variant.price))
        .filter((price) => !Number.isNaN(price));

      if (prices.length > 0) {
        return {
          min: Math.min(...prices),
          max: Math.max(...prices),
          hasVariants: true,
        };
      }
    }

    return {
      min: Number(product.price) || 0,
      max: Number(product.price) || 0,
      hasVariants: false,
    };
  };

  const getTotalStock = (product) => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce(
        (total, variant) => total + (Number(variant.stock) || 0),
        0
      );
    }
    return Number(product.stock) || 0;
  };

  const renderStars = (rating) => {
    const roundedRating = Math.round(rating);

    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-3 h-3 ${
              star <= roundedRating
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-200 fill-gray-200"
            }`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
      
      {/* =========================================================
          SECTION HEADER
      ========================================================= */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-6 h-[2px] bg-[#4F39F6]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4F39F6]">
              Featured Collection
            </span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl leading-tight font-light tracking-tight text-gray-900">
            Handpicked <span className="font-semibold text-gray-900">for you.</span>
          </h2>

          <p className="mt-4 text-sm sm:text-base text-gray-500 max-w-xl leading-relaxed">
            Explore products carefully selected from our collection for
            quality, style and everyday value.
          </p>
        </div>

        <Link
          href="/shop"
          className="group inline-flex items-center justify-center gap-2.5 self-start md:self-auto px-6 py-3 rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-800 hover:border-indigo-600 hover:text-indigo-600 transition-all duration-300 shadow-sm hover:shadow-md"
        >
          Explore all products
          <svg
            className="w-4 h-4 group-hover:translate-x-1 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* =========================================================
          PRODUCT GRID
      ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        {featuredProducts.map((product) => {
          const productId = product._id || product.id;
          const thumbnail = product.thumbnail || product.images?.[0] || null;

          const price = getProductPrice(product);
          const totalStock = getTotalStock(product);
          const inStock = totalStock > 0;
          const rating = Number(product.rating) || 0;
          const reviews = Number(product.numReviews) || 0;

          return (
            <Link
              key={productId}
              href={`/product/${productId}`}
              className="group block"
            >
              <article className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-white transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)]">
                
                {/* =================================================
                    IMAGE AREA
                ================================================= */}
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f7f7fa]">
                  
                  {/* Badges */}
                  <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">
                    {!inStock ? (
                      <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-900 shadow-sm backdrop-blur-md">
                        Sold out
                      </span>
                    ) : product.discount > 0 ? (
                      <span className="rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                        -{product.discount}%
                      </span>
                    ) : null}
                  </div>

                  {/* Wishlist */}
                  <div className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-md border border-white/50 text-gray-500 shadow-sm transition-all duration-300 group-hover:text-indigo-600 group-hover:bg-white">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                  </div>

                  {/* Image */}
                  <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-8">
                    {thumbnail ? (
                      <img
                        src={thumbnail}
                        alt={product.name}
                        className="h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    ) : (
                      <span className="text-5xl text-gray-300">📦</span>
                    )}
                  </div>
                </div>

                {/* =================================================
                    PRODUCT INFO
                ================================================= */}
                <div className="flex flex-1 flex-col p-5">
                  
                  {/* Category & Rating Row */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 truncate">
                      {product.category}
                    </p>
                    {rating > 0 && (
                      <div className="flex items-center gap-1">
                        {renderStars(rating)}
                        <span className="text-[10px] font-medium text-gray-400 ml-0.5">
                          ({reviews})
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Name */}
                  <h3 className="text-[15px] font-semibold text-gray-900 leading-snug line-clamp-2 min-h-[44px] transition-colors group-hover:text-indigo-600">
                    {product.name}
                  </h3>

                  {/* Price */}
                  <div className="mt-3 flex items-center flex-wrap gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      ${price.min.toFixed(2)}
                    </span>
                    {price.hasVariants && price.max !== price.min && (
                      <span className="text-sm font-medium text-gray-400 line-through">
                        ${price.max.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            </Link>
          );
        })}
      </div>

      {/* =========================================================
          BOTTOM CTA
      ========================================================= */}
      <div className="flex justify-center mt-16">
        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gray-900 text-white text-sm font-bold tracking-wide shadow-xl shadow-gray-900/20 hover:bg-black hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
        >
          Shop the full collection
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    </section>
  );
}