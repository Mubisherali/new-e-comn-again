'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  ShoppingBag,
  ArrowRight,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Package,
} from 'lucide-react';

export default function WishlistPage() {
  const { data: session, status } = useSession();

  const [wishlist, setWishlist] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState(null);

  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session) {
      fetchWishlist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, status]);

  const fetchWishlist = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();

      if (data.success) {
        setWishlist(data.wishlist);
        setProducts(data.products || []);
      } else {
        setError(data.message || 'Failed to load wishlist');
      }
    } catch (error) {
      console.error('Fetch wishlist error:', error);
      setError('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    setRemoving(productId);

    try {
      const response = await fetch(
        `/api/wishlist?productId=${productId}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (data.success) {
        setProducts((prev) =>
          prev.filter((product) => (product._id || product.id) !== productId)
        );

        setWishlist((prev) => ({
          ...prev,
          products: (prev?.products || []).filter(
            (id) => id !== productId
          ),
          totalItems: Math.max((prev?.totalItems || 1) - 1, 0),
        }));
      } else {
        alert(data.message || 'Failed to remove from wishlist');
      }
    } catch (error) {
      console.error('Remove error:', error);
      alert('Something went wrong');
    } finally {
      setRemoving(null);
    }
  };

  /* ================= HELPERS ================= */

  const getTotalStock = (product) => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce(
        (total, variant) => total + (variant.stock || 0),
        0
      );
    }

    return product.stock || 0;
  };

  const isInStock = (product) => {
    return getTotalStock(product) > 0;
  };

  /* ================= LOADING ================= */

  if (status === 'loading' || loading) {
    return (
      <main className="min-h-screen bg-[#f8f8fc]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

          {/* Header skeleton */}
          <div className="mb-8 flex items-end justify-between">
            <div>
              <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />

              <div className="mt-3 h-9 w-52 animate-pulse rounded-lg bg-slate-200" />

              <div className="mt-3 h-4 w-72 animate-pulse rounded bg-slate-200" />
            </div>

            <div className="hidden h-10 w-32 animate-pulse rounded-xl bg-slate-200 sm:block" />
          </div>

          {/* Product skeletons */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="aspect-square animate-pulse bg-slate-100" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-5 w-24 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  /* ================= ERROR ================= */

  if (error) {
    return (
      <main className="min-h-screen bg-[#f8f8fc]">
        <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-12">
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>

            <h1 className="mt-5 text-xl font-semibold text-slate-900">
              Couldn't load your wishlist
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchWishlist}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  /* ================= PAGE ================= */

  return (
    <main className="min-h-screen bg-[#f8f8fc]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12 mt-24">

        {/* ================= HEADER ================= */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#4F39F6]">
              <Heart className="h-4 w-4 fill-current" />
              My Collection
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
              Save the products you love and come back to them whenever you're
              ready.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Saved Items
              </p>

              <p className="mt-0.5 text-lg font-bold text-slate-900">
                {products.length}
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
            >
              Browse Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* ================= EMPTY ================= */}

        {products.length === 0 ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="flex min-h-[440px] flex-col items-center justify-center px-6 py-16 text-center">

              <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-[#4F39F6]/10">
                <Heart className="h-9 w-9 text-[#4F39F6]" />

                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm">
                  <span className="h-2 w-2 rounded-full bg-[#4F39F6]" />
                </span>
              </div>

              <h2 className="mt-6 text-xl font-semibold text-slate-900">
                Your wishlist is empty
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Start exploring NOVA and save products you'd like to keep an
                eye on.
              </p>

              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (

          /* ================= PRODUCT GRID ================= */

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {products.map((product) => {
              const productId = product._id || product.id;

              const minPrice =
                product.minPrice || product.price || 0;

              const maxPrice =
                product.maxPrice || product.price || 0;

              const hasVariants = minPrice !== maxPrice;

              const totalStock = getTotalStock(product);
              const inStock = isInStock(product);

              const thumbnail =
                product.thumbnail ||
                product.images?.[0] ||
                '';

              return (
                <article
                  key={productId}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-[#4F39F6]/20 hover:shadow-lg"
                >

                  {/* ================= IMAGE ================= */}

                  <Link
                    href={`/product/${productId}`}
                    className="block"
                  >
                    <div className="relative aspect-square overflow-hidden bg-slate-50">

                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={product.name}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="h-10 w-10 text-slate-300" />
                        </div>
                      )}

                      {/* Image overlay */}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition group-hover:opacity-100" />

                      {/* Stock badge */}

                      <div className="absolute bottom-3 left-3">
                        {inStock ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            In Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-red-600 shadow-sm backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                            Out of Stock
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* ================= REMOVE ================= */}

                  <button
                    type="button"
                    onClick={() => removeFromWishlist(productId)}
                    disabled={removing === productId}
                    aria-label="Remove from wishlist"
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-500 shadow-md backdrop-blur-sm transition hover:border-red-100 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {removing === productId ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <X className="h-4 w-4" />
                    )}
                  </button>

                  {/* ================= PRODUCT INFO ================= */}

                  <div className="p-4">

                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4F39F6]">
                      {product.category || 'Product'}
                    </p>

                    <Link href={`/product/${productId}`}>
                      <h2 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-slate-900 transition hover:text-[#4F39F6]">
                        {product.name}
                      </h2>
                    </Link>

                    {/* Price */}

                    <div className="mt-4 flex min-h-[28px] items-center gap-1.5">
                      <span className="text-lg font-bold tracking-tight text-slate-900">
                        ${Number(minPrice).toFixed(2)}
                      </span>

                      {hasVariants && (
                        <>
                          <span className="text-sm text-slate-300">
                            —
                          </span>

                          <span className="text-sm font-medium text-slate-400">
                            ${Number(maxPrice).toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Stock details */}

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      {inStock ? (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          {totalStock} available
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Out of stock
                        </div>
                      )}

                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F39F6]">
                        View
                        <ChevronRightIcon />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ================= TRUST FOOTER ================= */}

        {products.length > 0 && (
          <div className="mt-10 flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F39F6]/10">
              <CheckCircle2 className="h-4 w-4 text-[#4F39F6]" />
            </div>

            <p className="text-xs text-slate-400 sm:text-sm">
              Your wishlist is securely synced with your NOVA account.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

/* Small inline chevron component */

function ChevronRightIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path
        d="M7.5 4.5L13 10l-5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}