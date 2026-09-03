'use client';

import Link from 'next/link';

export default function ProductCard({ product, isInWishlist, onWishlistToggle, loading }) {
  const {
    id,
    name,
    description,
    price,
    category,
    thumbnail,
    minPrice,
    maxPrice,
    discount,
    isFeatured,
    stock,
    totalStock,
    variants = [],
  } = product || {};

  // Calculate price display
  const displayMinPrice = minPrice || price || 0;
  const displayMaxPrice = maxPrice || price || 0;
  const hasVariants = displayMinPrice !== displayMaxPrice;
  const finalPrice = discount > 0 ? displayMinPrice - (displayMinPrice * discount / 100) : displayMinPrice;
  const inStock = totalStock > 0 || stock > 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      {/* Wishlist Heart */}
      <button
        onClick={() => onWishlistToggle?.(id)}
        disabled={loading}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-400 hover:text-red-500 transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110 disabled:opacity-50"
      >
        {isInWishlist ? '❤️' : '🤍'}
      </button>

      {/* Discount Badge */}
      {discount > 0 && (
        <span className="absolute top-3 left-3 z-10 bg-green-500 text-white text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg shadow-green-500/25">
          -{discount}% OFF
        </span>
      )}

      {/* Product Image */}
      <Link href={`/product/${id}`} className="block">
        <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100/50 flex items-center justify-center p-6 overflow-hidden">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={name}
              className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700"
            />
          ) : (
            <span className="text-6xl text-gray-300">📦</span>
          )}
        </div>

        <div className="p-4 border-t border-gray-50">
          {/* Category */}
          <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-gray-400 mb-1 truncate">
            {category || 'Uncategorized'}
          </p>

          {/* Name */}
          <h3 className="text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
            {name || 'Product Name'}
          </h3>

          {/* Description Preview */}
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed min-h-[2.5rem]">
            {description || 'No description provided'}
          </p>

          {/* Price */}
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            {discount > 0 ? (
              <>
                <span className="text-lg font-bold text-indigo-600">
                  ${finalPrice.toFixed(2)}
                </span>
                <span className="text-xs text-gray-400 line-through">
                  ${displayMinPrice.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-indigo-600">
                ${displayMinPrice.toFixed(2)}
              </span>
            )}
            {hasVariants && (
              <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded-full">
                From
              </span>
            )}
            {hasVariants && displayMaxPrice !== displayMinPrice && (
              <span className="text-xs text-gray-400">- ${displayMaxPrice.toFixed(2)}</span>
            )}
          </div>

          {/* Stock Status */}
          <div className="mt-2 flex items-center gap-2">
            {inStock ? (
              <span className="text-[10px] text-green-600 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                ✓ In Stock ({totalStock || stock})
              </span>
            ) : (
              <span className="text-[10px] text-red-500 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                ✕ Out of Stock
              </span>
            )}
            {isFeatured && (
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                Featured
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}