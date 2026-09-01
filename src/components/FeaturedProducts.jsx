import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export default async function FeaturedProducts() {
  await connectDB();

  const featuredProducts = await Product.find({ isFeatured: true })
    .limit(8)
    .select("name price images thumbnail description category rating numReviews stock variants minPrice maxPrice discount")
    .lean();

  if (featuredProducts.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">
        <div className="text-center py-20 bg-gradient-to-b from-gray-50 to-white rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">✨</div>
          <p className="text-gray-500 text-lg">No featured products yet.</p>
          <p className="text-sm text-gray-400 mt-2">Mark products as featured in the admin panel.</p>
        </div>
      </section>
    );
  }

  const getProductPrice = (product) => {
    if (product.variants && product.variants.length > 0) {
      const prices = product.variants.map(v => v.price);
      return {
        min: Math.min(...prices),
        max: Math.max(...prices),
        hasVariants: true,
      };
    }
    return {
      min: product.price || 0,
      max: product.price || 0,
      hasVariants: false,
    };
  };

  const getTotalStock = (product) => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
    }
    return product.stock || 0;
  };

  const isInStock = (product) => getTotalStock(product) > 0;

  // Split into rows
  const firstRow = featuredProducts.slice(0, 4);
  const secondRow = featuredProducts.slice(4, 8);

  // Helper to render stars
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
      <div className="flex items-center gap-0.5">
        {[...Array(fullStars)].map((_, i) => (
          <svg key={`full-${i}`} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        {halfStar && (
          <svg className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
            <defs>
              <linearGradient id="half">
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="50%" stopColor="#e5e7eb" />
              </linearGradient>
            </defs>
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" fill="url(#half)" />
          </svg>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <svg key={`empty-${i}`} className="w-3.5 h-3.5 text-gray-200 fill-gray-200" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20">
      {/* Section Header with decorative line */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="w-8 h-0.5 bg-indigo-600"></span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              ✦ Collection
            </span>
            <span className="w-8 h-0.5 bg-indigo-600"></span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-gray-900">
            Featured <span className="font-bold text-indigo-600">Products</span>
          </h2>
          <p className="text-gray-400 text-sm mt-2 max-w-md">
            Discover our handpicked selection of premium products
          </p>
        </div>
        <Link
          href="/shop"
          className="group inline-flex items-center gap-2.5 mt-4 sm:mt-0 px-6 py-2.5 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-full hover:bg-indigo-100 transition-all duration-200"
        >
          View All Collection
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        {firstRow.map((product) => {
          const productId = product._id || product.id;
          const thumbnail = product.thumbnail || product.images?.[0] || null;
          const price = getProductPrice(product);
          const inStock = isInStock(product);
          const rating = product.rating || 0;

          return (
            <Link
              key={productId}
              href={`/product/${productId}`}
              className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-400 block"
            >
              {/* Badges */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                {!inStock && (
                  <span className="bg-red-500 text-white text-[9px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    Out of Stock
                  </span>
                )}
                {inStock && product.discount > 0 && (
                  <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[9px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg shadow-green-500/25">
                    -{product.discount}% OFF
                  </span>
                )}
              </div>

              {/* Wishlist Heart */}
              <button className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-white transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>

              {/* Image */}
              <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100/50 flex items-center justify-center p-6 overflow-hidden">
                {thumbnail ? (
                  <img
                    src={thumbnail}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <span className="text-6xl text-gray-300">📦</span>
                )}
              </div>

              {/* Info */}
              <div className="p-4 border-t border-gray-50">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400 mb-1">
                      {product.category}
                    </p>
                    <h3 className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </div>
                  {rating > 0 && (
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full">
                      <span className="text-yellow-500">★</span>
                      {rating.toFixed(1)}
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-lg font-bold text-indigo-600">
                    ${price.min.toFixed(2)}
                  </span>
                  {price.hasVariants && price.max !== price.min && (
                    <>
                      <span className="text-xs text-gray-400 line-through">
                        ${price.max.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-gray-400">-</span>
                    </>
                  )}
                  {price.hasVariants && (
                    <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded-full">
                      From
                    </span>
                  )}
                </div>

                {/* Rating Stars */}
                {rating > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    {renderStars(rating)}
                    <span className="text-[10px] text-gray-400">
                      ({product.numReviews || 0})
                    </span>
                  </div>
                )}

                {/* View Product Button */}
                <div className="mt-3">
                  <span className="inline-flex items-center justify-center w-full gap-2 px-4 py-2.5 text-xs font-medium text-white bg-indigo-600 rounded-xl group-hover:bg-indigo-700 transition-all duration-200 shadow-sm group-hover:shadow-lg group-hover:shadow-indigo-600/25">
                    View Product
                    <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Divider with animated decoration */}
      <div className="relative flex items-center justify-center my-12">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
        </div>
        <div className="relative flex items-center gap-4 px-6 py-2 bg-white">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-gray-400">
            ✦ New Arrivals
          </span>
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
        {secondRow.map((product) => {
          const productId = product._id || product.id;
          const thumbnail = product.thumbnail || product.images?.[0] || null;
          const price = getProductPrice(product);
          const inStock = isInStock(product);
          const rating = product.rating || 0;

          return (
            <Link
              key={productId}
              href={`/product/${productId}`}
              className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-400 block"
            >
              {/* Badges */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                {!inStock && (
                  <span className="bg-red-500 text-white text-[9px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    Out of Stock
                  </span>
                )}
                {inStock && product.discount > 0 && (
                  <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-[9px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg shadow-green-500/25">
                    -{product.discount}% OFF
                  </span>
                )}
              </div>

              {/* Wishlist Heart */}
              <button className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-white transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
              </button>

              {/* Image */}
              <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100/50 flex items-center justify-center p-6 overflow-hidden">
                {thumbnail ? (
                  <img
                    src={thumbnail}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
                  />
                ) : (
                  <span className="text-6xl text-gray-300">📦</span>
                )}
              </div>

              {/* Info */}
              <div className="p-4 border-t border-gray-50">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400 mb-1">
                      {product.category}
                    </p>
                    <h3 className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </div>
                  {rating > 0 && (
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-50 px-2 py-0.5 rounded-full">
                      <span className="text-yellow-500">★</span>
                      {rating.toFixed(1)}
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-lg font-bold text-indigo-600">
                    ${price.min.toFixed(2)}
                  </span>
                  {price.hasVariants && price.max !== price.min && (
                    <>
                      <span className="text-xs text-gray-400 line-through">
                        ${price.max.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-gray-400">-</span>
                    </>
                  )}
                  {price.hasVariants && (
                    <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded-full">
                      From
                    </span>
                  )}
                </div>

                {/* Rating Stars */}
                {rating > 0 && (
                  <div className="mt-2 flex items-center gap-2">
                    {renderStars(rating)}
                    <span className="text-[10px] text-gray-400">
                      ({product.numReviews || 0})
                    </span>
                  </div>
                )}

                {/* View Product Button */}
                <div className="mt-3">
                  <span className="inline-flex items-center justify-center w-full gap-2 px-4 py-2.5 text-xs font-medium text-white bg-indigo-600 rounded-xl group-hover:bg-indigo-700 transition-all duration-200 shadow-sm group-hover:shadow-lg group-hover:shadow-indigo-600/25">
                    View Product
                    <svg className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-14 text-center">
        <div className="inline-flex items-center gap-6 px-8 py-4 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 rounded-full border border-indigo-100/50">
          <span className="text-sm text-gray-600">
            ✨ Explore our complete collection
          </span>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-all duration-200 shadow-md hover:shadow-lg hover:shadow-indigo-600/25"
          >
            Shop All
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}