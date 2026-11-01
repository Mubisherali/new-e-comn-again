"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Heart,
  X,
  Package,
  ArrowRight,
  ShoppingBag,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Star,
  Tag,
  Sliders,
} from "lucide-react";

import { useWishlist } from "@/context/WishlistContext";

const CATEGORIES = [
  "Electronics",
  "Clothing",
  "Books",
  "Home & Garden",
  "Beauty",
  "Sports",
  "Toys",
  "Other",
];

const DEFAULT_FILTERS = {
  categories: [],
  minPrice: "",
  maxPrice: "",
  availability: "all",
  rating: "0",
  discounted: false,
  productType: "all",
  sort: "newest",
};

function getFiltersFromParams(params) {
  return {
    categories: (params.get("category") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    availability: params.get("availability") || "all",
    rating: params.get("rating") || "0",
    discounted: params.get("discounted") === "true",
    productType: params.get("productType") || "all",
    sort: params.get("sort") || "newest",
  };
}

function validateFilters(filters) {
  if (
    filters.minPrice !== "" &&
    (!Number.isFinite(Number(filters.minPrice)) ||
      Number(filters.minPrice) < 0)
  ) {
    return "Minimum price must be a valid non-negative number.";
  }

  if (
    filters.maxPrice !== "" &&
    (!Number.isFinite(Number(filters.maxPrice)) ||
      Number(filters.maxPrice) < 0)
  ) {
    return "Maximum price must be a valid non-negative number.";
  }

  if (
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice)
  ) {
    return "Maximum price must be greater than or equal to minimum price.";
  }

  return "";
}

function FilterControls({ value, onChange }) {
  const update = (key, nextValue) => {
    onChange((current) => ({
      ...current,
      [key]: nextValue,
    }));
  };

  const toggleCategory = (category) => {
    const exists = value.categories.includes(category);

    update(
      "categories",
      exists
        ? value.categories.filter((item) => item !== category)
        : [...value.categories, category]
    );
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">
            Categories
          </h3>

          {value.categories.length > 0 && (
            <button
              type="button"
              onClick={() => update("categories", [])}
              className="text-xs font-medium text-[#4F39F6] hover:underline"
            >
              Clear
            </button>
          )}
        </div>

        <div className="space-y-3">
          {CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={value.categories.includes(category)}
                onChange={() => toggleCategory(category)}
                className="w-4 h-4 rounded border-gray-300 accent-[#4F39F6] cursor-pointer"
              />

              <span className="text-sm text-gray-600 group-hover:text-gray-950 transition-colors">
                {category}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="h-px bg-gray-100" />

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Price range
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-gray-400 mb-1.5">
              Minimum ($)
            </label>

            <input
              type="number"
              min="0"
              value={value.minPrice}
              onChange={(e) => update("minPrice", e.target.value)}
              placeholder="0"
              className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:border-[#4F39F6] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-400 mb-1.5">
              Maximum ($)
            </label>

            <input
              type="number"
              min="0"
              value={value.maxPrice}
              onChange={(e) => update("maxPrice", e.target.value)}
              placeholder="Any"
              className="w-full h-10 px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:border-[#4F39F6] focus:bg-white"
            />
          </div>
        </div>

        {value.minPrice !== "" &&
          value.maxPrice !== "" &&
          Number(value.minPrice) > Number(value.maxPrice) && (
            <p className="mt-2 text-xs text-red-500">
              Maximum price must be greater than minimum price.
            </p>
          )}
      </section>

      <div className="h-px bg-gray-100" />

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Availability
        </h3>

        <div className="space-y-3">
          {[
            { label: "All products", value: "all" },
            { label: "In stock", value: "in-stock" },
            { label: "Out of stock", value: "out-of-stock" },
          ].map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                type="radio"
                name="availability"
                value={option.value}
                checked={value.availability === option.value}
                onChange={() => update("availability", option.value)}
                className="w-4 h-4 accent-[#4F39F6]"
              />

              <span className="text-sm text-gray-600">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="h-px bg-gray-100" />

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Customer rating
        </h3>

        <div className="space-y-3">
          {[
            { label: "Any rating", value: "0" },
            { label: "4 stars & above", value: "4" },
            { label: "3 stars & above", value: "3" },
            { label: "2 stars & above", value: "2" },
            { label: "1 star & above", value: "1" },
          ].map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                type="radio"
                name="rating"
                value={option.value}
                checked={value.rating === option.value}
                onChange={() => update("rating", option.value)}
                className="w-4 h-4 accent-[#4F39F6]"
              />

              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                {option.value !== "0" && (
                  <Star
                    className="w-3.5 h-3.5 text-amber-400"
                    fill="currentColor"
                  />
                )}
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="h-px bg-gray-100" />

      <section>
        <h3 className="text-sm font-semibold text-gray-900 mb-4">
          Product type
        </h3>

        <select
          value={value.productType}
          onChange={(e) => update("productType", e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#4F39F6]"
        >
          <option value="all">All types</option>
          <option value="simple">Simple products</option>
          <option value="variant">Products with variants</option>
        </select>
      </section>

      <div className="h-px bg-gray-100" />

      <section>
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#4F39F6]" />
            <span className="text-sm font-semibold text-gray-900">
              Discounted products
            </span>
          </span>

          <input
            type="checkbox"
            checked={value.discounted}
            onChange={(e) => update("discounted", e.target.checked)}
            className="w-4 h-4 accent-[#4F39F6]"
          />
        </label>

        <p className="text-xs text-gray-400 mt-2">
          Only show products with an active discount.
        </p>
      </section>
    </div>
  );
}

function ShopContent() {
  const { status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { wishlist, toggleWishlist, isInWishlist } = useWishlist();

  // A string is safer as an effect dependency than the searchParams object.
  const queryString = searchParams.toString();

  const urlParams = useMemo(
    () => new URLSearchParams(queryString),
    [queryString]
  );

  const searchTerm = urlParams.get("search") || "";
  const selectedProductId = urlParams.get("selected") || "";

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [wishlistPending, setWishlistPending] = useState([]);

  // -----------------------------------------------------
  // URL -> APPLIED FILTERS
  // Only runs when the actual URL query string changes.
  // -----------------------------------------------------

  useEffect(() => {
    const params = new URLSearchParams(queryString);
    const urlFilters = getFiltersFromParams(params);

    setFilters(urlFilters);
    setDraftFilters(urlFilters);
    setPage(Math.max(1, Number(params.get("page")) || 1));
    setFilterError("");
  }, [queryString]);

  // -----------------------------------------------------
  // BUILD URL
  // -----------------------------------------------------

  const buildUrl = (nextFilters, nextPage = 1) => {
    const params = new URLSearchParams();

    // Preserve Navbar search.
    if (searchTerm) params.set("search", searchTerm);

    if (nextFilters.categories.length > 0) {
      params.set("category", nextFilters.categories.join(","));
    }

    if (nextFilters.minPrice !== "") {
      params.set("minPrice", nextFilters.minPrice);
    }

    if (nextFilters.maxPrice !== "") {
      params.set("maxPrice", nextFilters.maxPrice);
    }

    if (nextFilters.availability !== "all") {
      params.set("availability", nextFilters.availability);
    }

    if (nextFilters.rating !== "0") {
      params.set("rating", nextFilters.rating);
    }

    if (nextFilters.discounted) {
      params.set("discounted", "true");
    }

    if (nextFilters.productType !== "all") {
      params.set("productType", nextFilters.productType);
    }

    if (nextFilters.sort !== "newest") {
      params.set("sort", nextFilters.sort);
    }

    if (selectedProductId) {
      params.set("selected", selectedProductId);
    }

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }

    const query = params.toString();
    return query ? `/shop?${query}` : "/shop";
  };

  // -----------------------------------------------------
  // APPLY FILTERS
  // Shared by desktop and mobile.
  // -----------------------------------------------------

  const applyFilters = (nextFilters = draftFilters) => {
    const validationError = validateFilters(nextFilters);

    if (validationError) {
      setFilterError(validationError);
      return;
    }

    setFilterError("");
    setFilters(nextFilters);
    setDraftFilters(nextFilters);
    setPage(1);
    setMobileFiltersOpen(false);

    router.replace(buildUrl(nextFilters, 1), {
      scroll: false,
    });
  };

  const resetFilters = () => {
    setFilterError("");
    setDraftFilters(DEFAULT_FILTERS);
    applyFilters(DEFAULT_FILTERS);
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setPage(nextPage);

    router.replace(buildUrl(filters, nextPage), {
      scroll: false,
    });
  };

  // -----------------------------------------------------
  // ACTIVE FILTER COUNT
  // -----------------------------------------------------

  const activeFilterCount = useMemo(() => {
    let count = filters.categories.length;

    if (filters.minPrice !== "") count++;
    if (filters.maxPrice !== "") count++;
    if (filters.availability !== "all") count++;
    if (filters.rating !== "0") count++;
    if (filters.discounted) count++;
    if (filters.productType !== "all") count++;

    return count;
  }, [filters]);

  // -----------------------------------------------------
  // API QUERY
  // Only applied URL filters trigger a fetch.
  // Draft input changes do not trigger this effect.
  // -----------------------------------------------------

  const apiQueryString = useMemo(() => {
    const source = new URLSearchParams(queryString);
    const params = new URLSearchParams();

    const allowedKeys = [
      "search",
      "category",
      "minPrice",
      "maxPrice",
      "availability",
      "rating",
      "discounted",
      "productType",
      "sort",
      "page",
    ];

    allowedKeys.forEach((key) => {
      const value = source.get(key);
      if (value !== null && value !== "") {
        params.set(key, value);
      }
    });

    params.set("limit", "12");

    return params.toString();
  }, [queryString]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/products?${apiQueryString}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load products.");
        }

        if (cancelled) return;

        let fetchedProducts = data.products || [];

        // Move a Navbar-selected product to the beginning if present.
        if (selectedProductId) {
          const selectedIndex = fetchedProducts.findIndex(
            (product) =>
              String(product._id || product.id) ===
              String(selectedProductId)
          );

          if (selectedIndex > 0) {
            const selectedProduct = fetchedProducts[selectedIndex];

            fetchedProducts = [
              selectedProduct,
              ...fetchedProducts.slice(0, selectedIndex),
              ...fetchedProducts.slice(selectedIndex + 1),
            ];
          }
        }

        setProducts(fetchedProducts);
        setTotal(data.total ?? data.count ?? fetchedProducts.length);
        setTotalPages(Math.max(1, data.totalPages || 1));
      } catch (fetchError) {
        if (fetchError.name === "AbortError") return;

        if (!cancelled) {
          console.error("Shop products error:", fetchError);
          setError(fetchError.message || "Failed to load products.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [apiQueryString, retryKey, selectedProductId]);

  // -----------------------------------------------------
  // WISHLIST
  // -----------------------------------------------------

  const handleWishlistToggle = async (productId) => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "loading") return;

    const id = String(productId);

    if (wishlistPending.includes(id)) return;

    setWishlistPending((current) => [...current, id]);

    try {
      const result = await toggleWishlist(id);

      if (!result?.success) {
        if (result?.reason === "unauthenticated") {
          router.push("/login");
        } else {
          alert("Could not update wishlist. Please try again.");
        }
      }
    } catch (wishlistError) {
      console.error("Wishlist error:", wishlistError);
      alert("Could not update wishlist. Please try again.");
    } finally {
      setWishlistPending((current) =>
        current.filter((item) => item !== id)
      );
    }
  };

  // -----------------------------------------------------
  // LOADING
  // -----------------------------------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fafafd]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">
          <div className="animate-pulse">
            <div className="w-24 h-3 bg-gray-200 rounded mb-5" />
            <div className="w-64 h-10 bg-gray-200 rounded mb-3" />
            <div className="w-80 max-w-full h-4 bg-gray-200 rounded mb-10" />

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-100 rounded-2xl overflow-hidden"
                >
                  <div className="aspect-square bg-gray-100" />
                  <div className="p-4">
                    <div className="w-16 h-2.5 bg-gray-200 rounded mb-3" />
                    <div className="w-3/4 h-4 bg-gray-200 rounded mb-3" />
                    <div className="w-24 h-5 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    );
  }

  // -----------------------------------------------------
  // ERROR
  // -----------------------------------------------------

  if (error) {
    return (
      <main className="min-h-screen bg-[#fafafd]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">
          <div className="max-w-lg mx-auto text-center bg-white border border-red-100 rounded-3xl p-8 shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 flex items-center justify-center mb-5">
              <Package className="w-6 h-6 text-red-500" />
            </div>

            <h2 className="text-xl font-semibold text-gray-900">
              Something went wrong
            </h2>

            <p className="text-sm text-gray-500 mt-2">{error}</p>

            <button
              type="button"
              onClick={() => setRetryKey((current) => current + 1)}
              className="mt-6 px-6 py-3 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  // -----------------------------------------------------
  // MAIN
  // -----------------------------------------------------

  return (
    <main className="min-h-screen bg-[#fafafd]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 sm:pt-32 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-9">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-7 h-px bg-[#4F39F6]" />
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4F39F6]">
                NOVA Store
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-light tracking-tight text-gray-950 leading-tight">
              Discover <span className="font-semibold">something</span> new.
            </h1>

            <p className="mt-3 text-sm sm:text-base text-gray-500 max-w-xl">
              {searchTerm
                ? `Showing results for "${searchTerm}"`
                : "Explore everything NOVA has to offer."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-full">
              <ShoppingBag className="w-4 h-4 text-[#4F39F6]" />
              <span className="text-xs font-medium text-gray-500">
                {total} {total === 1 ? "product" : "products"}
              </span>
            </div>

            <Link
              href="/wishlist"
              className="inline-flex sm:hidden items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700"
            >
              <Heart className="w-4 h-4 text-[#4F39F6]" />
              Wishlist
              {wishlist.length > 0 && (
                <span className="text-xs font-semibold text-[#4F39F6]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => {
                setDraftFilters(filters);
                setFilterError("");
                setMobileFiltersOpen(true);
              }}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#4F39F6] text-white text-[10px] flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ACTIVE FILTER CHIPS */}

        {(activeFilterCount > 0 || searchTerm) && (
          <div className="flex flex-wrap items-center gap-2 mb-7">
            <span className="text-xs text-gray-400 mr-1">
              Active filters:
            </span>

            {searchTerm && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4F39F6]/8 text-[#4F39F6] text-xs font-medium">
                Search: {searchTerm}
              </span>
            )}

            {filters.categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  applyFilters({
                    ...filters,
                    categories: filters.categories.filter(
                      (item) => item !== category
                    ),
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4F39F6]/8 text-[#4F39F6] text-xs font-medium"
              >
                {category}
                <X className="w-3 h-3" />
              </button>
            ))}

            {(filters.minPrice !== "" || filters.maxPrice !== "") && (
              <button
                type="button"
                onClick={() =>
                  applyFilters({
                    ...filters,
                    minPrice: "",
                    maxPrice: "",
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                Price range
                <X className="w-3 h-3" />
              </button>
            )}

            {filters.availability !== "all" && (
              <button
                type="button"
                onClick={() =>
                  applyFilters({ ...filters, availability: "all" })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                {filters.availability === "in-stock"
                  ? "In stock"
                  : "Out of stock"}
                <X className="w-3 h-3" />
              </button>
            )}

            {filters.rating !== "0" && (
              <button
                type="button"
                onClick={() => applyFilters({ ...filters, rating: "0" })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                {filters.rating}+ stars
                <X className="w-3 h-3" />
              </button>
            )}

            {filters.discounted && (
              <button
                type="button"
                onClick={() =>
                  applyFilters({ ...filters, discounted: false })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                Discounted
                <X className="w-3 h-3" />
              </button>
            )}

            {filters.productType !== "all" && (
              <button
                type="button"
                onClick={() =>
                  applyFilters({ ...filters, productType: "all" })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                {filters.productType === "simple" ? "Simple" : "Variant"}
                <X className="w-3 h-3" />
              </button>
            )}

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#4F39F6] hover:underline ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* MOBILE FILTER DRAWER */}

        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => {
                setDraftFilters(filters);
                setFilterError("");
                setMobileFiltersOpen(false);
              }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#4F39F6]">
                    NOVA Store
                  </p>
                  <h2 className="text-xl font-semibold text-gray-900 mt-1">
                    Filters
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDraftFilters(filters);
                    setFilterError("");
                    setMobileFiltersOpen(false);
                  }}
                  aria-label="Close filters"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <FilterControls
                  value={draftFilters}
                  onChange={setDraftFilters}
                />

                <div className="mt-7">
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Sort products
                  </label>

                  <select
                    value={draftFilters.sort}
                    onChange={(e) =>
                      setDraftFilters((current) => ({
                        ...current,
                        sort: e.target.value,
                      }))
                    }
                    className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-700 outline-none focus:border-[#4F39F6]"
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Top rated</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>

                {filterError && (
                  <p className="mt-4 text-sm text-red-500">{filterError}</p>
                )}
              </div>

              <div className="p-5 border-t border-gray-100 flex gap-3">
                <button
                  type="button"
                  onClick={() => setDraftFilters(DEFAULT_FILTERS)}
                  className="h-12 px-5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => applyFilters(draftFilters)}
                  className="flex-1 h-12 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
                >
                  Apply filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHOP LAYOUT */}

        <div className="flex items-start gap-8">
          {/* DESKTOP SIDEBAR */}

          <aside className="hidden lg:block w-[250px] shrink-0">
            <div className="sticky top-28 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-7">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#4F39F6]" />
                  <h2 className="text-base font-semibold text-gray-900">
                    Filters
                  </h2>
                </div>

                {activeFilterCount > 0 && (
                  <span className="text-[10px] font-semibold text-[#4F39F6] bg-[#4F39F6]/8 rounded-full px-2 py-1">
                    {activeFilterCount} active
                  </span>
                )}
              </div>

              <FilterControls
                value={draftFilters}
                onChange={setDraftFilters}
              />

              <div className="mt-7 space-y-3">
                {filterError && (
                  <p className="text-xs text-red-500">{filterError}</p>
                )}

                <button
                  type="button"
                  onClick={() => applyFilters(draftFilters)}
                  className="w-full h-11 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
                >
                  Apply Filters
                </button>

                <button
                  type="button"
                  onClick={() => setDraftFilters(DEFAULT_FILTERS)}
                  className="w-full h-11 flex items-center justify-center gap-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset selection
                </button>
              </div>

              <p className="text-center text-xs text-gray-400 mt-4">
                {total} matching products
              </p>
            </div>
          </aside>

          {/* PRODUCTS AREA */}

          <section className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {total} {total === 1 ? "product" : "products"}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Page {page} of {totalPages}
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <label htmlFor="shop-sort" className="text-xs text-gray-400">
                  Sort by
                </label>

                <select
                  id="shop-sort"
                  value={draftFilters.sort}
                  onChange={(e) =>
                    setDraftFilters((current) => ({
                      ...current,
                      sort: e.target.value,
                    }))
                  }
                  className="h-10 px-3 rounded-xl bg-white border border-gray-200 text-sm text-gray-700 outline-none focus:border-[#4F39F6]"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top rated</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            {products.length === 0 ? (
              <div className="py-24 text-center bg-white border border-gray-100 rounded-3xl">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                  <Package className="w-6 h-6 text-gray-300" />
                </div>

                <h2 className="mt-6 text-xl font-semibold text-gray-900">
                  No products found
                </h2>

                <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
                  We couldn't find products matching these filters. Try
                  adjusting your selection.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-7 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
                >
                  Clear filters
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10">
                {products.map((product, index) => {
                  const productId = String(product._id || product.id);
                  const productInWishlist = isInWishlist(productId);
                  const isWishlistPending =
                    wishlistPending.includes(productId);

                  const minPrice = Number(
                    product.effectiveMinPrice ??
                      product.minPrice ??
                      product.price ??
                      0
                  );

                  const maxPrice = Number(
                    product.effectiveMaxPrice ??
                      product.maxPrice ??
                      product.price ??
                      0
                  );

                  const hasVariants = minPrice !== maxPrice;
                  const totalStock = Number(
                    product.totalStock ?? product.stock ?? 0
                  );
                  const inStock = totalStock > 0;
                  const isSelected =
                    index === 0 && Boolean(selectedProductId);

                  return (
                    <article key={productId} className="group min-w-0">
                      <div
                        className={`relative aspect-square rounded-2xl sm:rounded-3xl bg-white border overflow-hidden ${
                          isSelected
                            ? "border-[#4F39F6]/40 ring-4 ring-[#4F39F6]/8"
                            : "border-gray-100"
                        }`}
                      >
                        <Link
                          href={`/product/${productId}`}
                          className="block w-full h-full"
                        >
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-12 h-12 text-gray-200" />
                            </div>
                          )}
                        </Link>

                        {isSelected && (
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#4F39F6] text-white text-[9px] font-semibold uppercase tracking-wider">
                            Selected
                          </div>
                        )}

                        {product.discount > 0 && (
                          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#4F39F6] text-white text-[9px] font-semibold">
                            {product.discount}% OFF
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => handleWishlistToggle(productId)}
                          disabled={isWishlistPending || status === "loading"}
                          aria-label={
                            productInWishlist
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          aria-pressed={productInWishlist}
                          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 disabled:opacity-60 ${
                            productInWishlist
                              ? "bg-white text-[#4F39F6]"
                              : "bg-white/90 text-gray-500 hover:text-[#4F39F6]"
                          }`}
                        >
                          <Heart
                            className="w-4 h-4"
                            fill={
                              productInWishlist ? "currentColor" : "none"
                            }
                            strokeWidth={1.8}
                          />
                        </button>

                        {!inStock && (
                          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-gray-900/85 text-white text-[9px] font-medium">
                            Out of stock
                          </div>
                        )}
                      </div>

                      <Link
                        href={`/product/${productId}`}
                        className="block pt-4 px-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F39F6] truncate">
                            {product.category}
                          </p>

                          {product.rating > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-amber-500 font-medium shrink-0">
                              <Star
                                className="w-3 h-3"
                                fill="currentColor"
                              />
                              {Number(product.rating).toFixed(1)}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1.5 text-sm sm:text-[15px] font-semibold text-gray-900 line-clamp-1 group-hover:text-[#4F39F6] transition-colors">
                          {product.name}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                          <span className="text-base sm:text-lg font-bold text-gray-950">
                            ${minPrice.toFixed(2)}
                          </span>

                          {hasVariants && (
                            <span className="text-[10px] sm:text-xs text-gray-400">
                              – ${maxPrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span
                            className={`text-[10px] ${
                              inStock ? "text-gray-400" : "text-red-500"
                            }`}
                          >
                            {inStock
                              ? `${totalStock} available`
                              : "Currently unavailable"}
                          </span>

                          <span className="hidden sm:flex items-center gap-1 text-[10px] font-medium text-gray-400 group-hover:text-[#4F39F6] transition-colors">
                            View
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}

            {/* PAGINATION */}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => changePage(page - 1)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:border-[#4F39F6] hover:text-[#4F39F6] disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                )
                  .filter(
                    (number) =>
                      number === 1 ||
                      number === totalPages ||
                      Math.abs(number - page) <= 1
                  )
                  .map((number, index, visiblePages) => (
                    <span key={number} className="contents">
                      {index > 0 &&
                        number - visiblePages[index - 1] > 1 && (
                          <span className="px-1 text-gray-400">…</span>
                        )}

                      <button
                        type="button"
                        onClick={() => changePage(number)}
                        className={`w-10 h-10 rounded-xl text-sm font-semibold transition-colors ${
                          page === number
                            ? "bg-[#4F39F6] text-white"
                            : "bg-white border border-gray-200 text-gray-600 hover:border-[#4F39F6] hover:text-[#4F39F6]"
                        }`}
                      >
                        {number}
                      </button>
                    </span>
                  ))}

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => changePage(page + 1)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 hover:border-[#4F39F6] hover:text-[#4F39F6] disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fafafd]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">
            <div className="animate-pulse">
              <div className="w-24 h-3 bg-gray-200 rounded mb-5" />
              <div className="w-64 h-10 bg-gray-200 rounded mb-3" />
              <div className="w-80 max-w-full h-4 bg-gray-200 rounded mb-10" />

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl overflow-hidden"
                  >
                    <div className="aspect-square bg-gray-100" />
                    <div className="p-4">
                      <div className="w-16 h-2.5 bg-gray-200 rounded mb-3" />
                      <div className="w-3/4 h-4 bg-gray-200 rounded mb-3" />
                      <div className="w-24 h-5 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      }
    >
      <ShopContent />
    </Suspense>
  );
}