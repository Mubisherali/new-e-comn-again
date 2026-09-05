'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  Heart,
  X,
  ChevronDown,
  Package,
  ArrowRight,
  Sparkles,
  Check,
  ShoppingBag,
} from 'lucide-react';

// -----------------------------------------------------
// SHOP CONTENT
// -----------------------------------------------------

function ShopContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialSelected = searchParams.get('selected') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(initialSearch);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('newest');

  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [selectedProductId, setSelectedProductId] =
    useState(initialSelected);

  const [mobileFiltersOpen, setMobileFiltersOpen] =
    useState(false);

  const categories = [
    'Electronics',
    'Clothing',
    'Books',
    'Home & Garden',
    'Beauty',
    'Sports',
    'Toys',
    'Other',
  ];

  // -----------------------------------------------------
  // FETCH PRODUCTS
  // -----------------------------------------------------

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, category, sort, selectedProductId]);

  // -----------------------------------------------------
  // SYNC URL → STATE
  // -----------------------------------------------------

  useEffect(() => {
    const urlCategory = searchParams.get('category');
    const urlSearch = searchParams.get('search');
    const urlSelected = searchParams.get('selected');

    setCategory(urlCategory || 'all');
    setSearch(urlSearch || '');
    setSearchTerm(urlSearch || '');
    setSelectedProductId(urlSelected || '');
  }, [searchParams]);

  // -----------------------------------------------------
  // FETCH WISHLIST
  // -----------------------------------------------------

  useEffect(() => {
    if (session) {
      fetchWishlist();
    } else {
      setWishlist([]);
    }
  }, [session]);

  // -----------------------------------------------------
  // PRODUCTS API
  // -----------------------------------------------------

  const fetchProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();

      if (searchTerm) {
        params.append('search', searchTerm);
      }

      if (category && category !== 'all') {
        params.append('category', category);
      }

      if (sort) {
        params.append('sort', sort);
      }

      const response = await fetch(
        `/api/products?${params.toString()}`
      );

      const data = await response.json();

      if (response.ok && data.success) {
        const fetchedProducts = data.products || [];

        // Keep selected navbar-search product first
        if (selectedProductId) {
          const selectedIndex = fetchedProducts.findIndex(
            (product) =>
              String(product._id || product.id) ===
              String(selectedProductId)
          );

          if (selectedIndex > 0) {
            const selectedProduct =
              fetchedProducts[selectedIndex];

            const reorderedProducts = [
              selectedProduct,
              ...fetchedProducts.slice(0, selectedIndex),
              ...fetchedProducts.slice(selectedIndex + 1),
            ];

            setProducts(reorderedProducts);
          } else {
            setProducts(fetchedProducts);
          }
        } else {
          setProducts(fetchedProducts);
        }
      } else {
        setError(
          data.message || 'Failed to load products'
        );
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------
  // WISHLIST
  // -----------------------------------------------------

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();

      if (data.success) {
        const productIds = data.products.map(
          (product) => product._id || product.id
        );

        setWishlist(productIds);
      }
    } catch (error) {
      console.error(
        'Failed to fetch wishlist:',
        error
      );
    }
  };

  const toggleWishlist = async (productId) => {
    if (status === 'unauthenticated') {
      alert('Please login to add items to wishlist');
      return;
    }

    setWishlistLoading(true);

    try {
      const isInWishlist =
        wishlist.includes(productId);

      if (isInWishlist) {
        const response = await fetch(
          `/api/wishlist?productId=${productId}`,
          {
            method: 'DELETE',
          }
        );

        const data = await response.json();

        if (data.success) {
          setWishlist((current) =>
            current.filter(
              (id) => id !== productId
            )
          );
        }
      } else {
        const response = await fetch(
          '/api/wishlist',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              productId,
            }),
          }
        );

        const data = await response.json();

        if (data.success) {
          setWishlist((current) => [
            ...current,
            productId,
          ]);
        }
      }
    } catch (error) {
      console.error(
        'Wishlist error:',
        error
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // -----------------------------------------------------
  // SEARCH
  // -----------------------------------------------------

  const handleSearch = (e) => {
    e.preventDefault();

    const trimmedSearch = search.trim();

    setSearchTerm(trimmedSearch);
    setSelectedProductId('');

    const params = new URLSearchParams();

    if (trimmedSearch) {
      params.append(
        'search',
        trimmedSearch
      );
    }

    if (
      category &&
      category !== 'all'
    ) {
      params.append(
        'category',
        category
      );
    }

    if (sort) {
      params.append(
        'sort',
        sort
      );
    }

    router.push(
      `/shop?${params.toString()}`
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      const trimmedSearch =
        search.trim();

      setSearchTerm(trimmedSearch);
      setSelectedProductId('');

      const params =
        new URLSearchParams();

      if (trimmedSearch) {
        params.append(
          'search',
          trimmedSearch
        );
      }

      if (
        category &&
        category !== 'all'
      ) {
        params.append(
          'category',
          category
        );
      }

      if (sort) {
        params.append(
          'sort',
          sort
        );
      }

      router.push(
        `/shop?${params.toString()}`
      );
    }
  };

  // -----------------------------------------------------
  // CLEAR SEARCH
  // -----------------------------------------------------

  const clearSearch = () => {
    setSearch('');
    setSearchTerm('');
    setSelectedProductId('');

    const params =
      new URLSearchParams();

    if (
      category &&
      category !== 'all'
    ) {
      params.append(
        'category',
        category
      );
    }

    if (sort) {
      params.append(
        'sort',
        sort
      );
    }

    router.push(
      `/shop?${params.toString()}`
    );
  };

  // -----------------------------------------------------
  // CATEGORY
  // -----------------------------------------------------

  const handleCategoryChange = (
    value
  ) => {
    setCategory(value);
    setSelectedProductId('');

    const params =
      new URLSearchParams();

    if (searchTerm) {
      params.append(
        'search',
        searchTerm
      );
    }

    if (
      value &&
      value !== 'all'
    ) {
      params.append(
        'category',
        value
      );
    }

    if (sort) {
      params.append(
        'sort',
        sort
      );
    }

    router.push(
      `/shop?${params.toString()}`
    );

    setMobileFiltersOpen(false);
  };

  // -----------------------------------------------------
  // SORT
  // -----------------------------------------------------

  const handleSortChange = (
    value
  ) => {
    setSort(value);
    setSelectedProductId('');

    const params =
      new URLSearchParams();

    if (searchTerm) {
      params.append(
        'search',
        searchTerm
      );
    }

    if (
      category &&
      category !== 'all'
    ) {
      params.append(
        'category',
        category
      );
    }

    if (value) {
      params.append(
        'sort',
        value
      );
    }

    router.push(
      `/shop?${params.toString()}`
    );
  };

  // -----------------------------------------------------
  // PRODUCT HELPERS
  // -----------------------------------------------------

  const getTotalStock = (product) => {
    if (
      product.totalStock !==
      undefined
    ) {
      return product.totalStock;
    }

    if (
      product.variants &&
      product.variants.length > 0
    ) {
      return product.variants.reduce(
        (total, variant) =>
          total + (variant.stock || 0),
        0
      );
    }

    return product.stock || 0;
  };

  const isInStock = (product) => {
    return (
      getTotalStock(product) > 0
    );
  };

  const getSearchInfo = () => {
    if (searchTerm) {
      return `Showing results for "${searchTerm}"`;
    }

    if (
      category &&
      category !== 'all'
    ) {
      return `Showing ${category} products`;
    }

    return 'Explore everything NOVA has to offer';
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

            <div className="flex gap-3 mb-10">
              <div className="h-12 flex-1 bg-gray-200 rounded-xl" />
              <div className="h-12 w-32 bg-gray-200 rounded-xl" />
              <div className="h-12 w-32 bg-gray-200 rounded-xl" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">

              {Array.from({ length: 8 }).map(
                (_, index) => (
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
                )
              )}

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

            <p className="text-sm text-gray-500 mt-2">
              {error}
            </p>

            <button
              onClick={fetchProducts}
              className="mt-6 inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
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

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 lg:pt-34 sm:pt-34 pt-28 pb-20">

        {/* --------------------------------------------- */}
        {/* PAGE HEADER */}
        {/* --------------------------------------------- */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-9">

          <div>

            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-7 h-px bg-[#4F39F6]" />

              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4F39F6]">
                NOVA Store
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[48px] font-light tracking-tight text-gray-950 leading-tight">
              Discover{" "}
              <span className="font-semibold">
                something
              </span>{" "}
              new.
            </h1>

            <p className="mt-3 text-sm sm:text-base text-gray-500 max-w-xl">
              {getSearchInfo()}
            </p>

          </div>

          <div className="flex items-center gap-3">

            <div className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-100 rounded-full">
              <ShoppingBag className="w-4 h-4 text-[#4F39F6]" />

              <span className="text-xs font-medium text-gray-500">
                {products.length}{" "}
                {products.length === 1
                  ? 'product'
                  : 'products'}
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                setMobileFiltersOpen(
                  true
                )
              }
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

          </div>

        </div>

        {/* --------------------------------------------- */}
        {/* FILTER BAR */}
        {/* --------------------------------------------- */}

        <div className="bg-white border border-gray-100 rounded-2xl p-2 sm:p-3 mb-10 shadow-sm">

          <div className="flex flex-col lg:flex-row gap-2">

            {/* Search */}

            <form
              onSubmit={handleSearch}
              className="flex-1 flex gap-2"
            >

              <div className="relative flex-1">

                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) =>
                    setSearch(
                      e.target.value
                    )
                  }
                  onKeyDown={
                    handleKeyDown
                  }
                  placeholder="Search products..."
                  className="w-full h-11 pl-11 pr-10 bg-gray-50 border border-transparent rounded-xl text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#4F39F6]/30 focus:ring-4 focus:ring-[#4F39F6]/8 transition-all"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() =>
                      setSearch('')
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

              </div>

              <button
                type="submit"
                className="h-11 px-5 sm:px-6 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
              >
                Search
              </button>

            </form>

            {/* Desktop Filters */}

            <div className="hidden lg:flex gap-2">

              <div className="relative">

                <select
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(
                      e.target.value
                    )
                  }
                  className="appearance-none h-11 pl-4 pr-10 bg-gray-50 border border-transparent rounded-xl text-sm text-gray-700 font-medium focus:outline-none focus:bg-white focus:border-[#4F39F6]/30 cursor-pointer"
                >
                  <option value="all">
                    All Categories
                  </option>

                  {categories.map(
                    (cat) => (
                      <option
                        key={cat}
                        value={cat}
                      >
                        {cat}
                      </option>
                    )
                  )}
                </select>

                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

              </div>

              <div className="relative">

                <select
                  value={sort}
                  onChange={(e) =>
                    handleSortChange(
                      e.target.value
                    )
                  }
                  className="appearance-none h-11 pl-4 pr-10 bg-gray-50 border border-transparent rounded-xl text-sm text-gray-700 font-medium focus:outline-none focus:bg-white focus:border-[#4F39F6]/30 cursor-pointer"
                >
                  <option value="newest">
                    Newest
                  </option>

                  <option value="oldest">
                    Oldest
                  </option>

                  <option value="price-low">
                    Price: Low to High
                  </option>

                  <option value="price-high">
                    Price: High to Low
                  </option>

                  <option value="name">
                    Name A-Z
                  </option>
                </select>

                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

              </div>

            </div>

          </div>

        </div>

        {/* --------------------------------------------- */}
        {/* MOBILE FILTER DRAWER */}
        {/* --------------------------------------------- */}

        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">

            <div
              className="absolute inset-0 bg-black/30 backdrop-blur-sm"
              onClick={() =>
                setMobileFiltersOpen(
                  false
                )
              }
            />

            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-[2rem] p-6 shadow-2xl">

              <div className="flex items-center justify-between mb-6">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#4F39F6]">
                    Filters
                  </p>

                  <h3 className="text-xl font-semibold text-gray-900 mt-1">
                    Refine your search
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setMobileFiltersOpen(
                      false
                    )
                  }
                  className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

              {/* Category */}

              <div className="mb-5">

                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(e) =>
                    handleCategoryChange(
                      e.target.value
                    )
                  }
                  className="w-full h-12 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#4F39F6]"
                >
                  <option value="all">
                    All Categories
                  </option>

                  {categories.map(
                    (cat) => (
                      <option
                        key={cat}
                        value={cat}
                      >
                        {cat}
                      </option>
                    )
                  )}
                </select>

              </div>

              {/* Sort */}

              <div>

                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Sort By
                </label>

                <select
                  value={sort}
                  onChange={(e) =>
                    handleSortChange(
                      e.target.value
                    )
                  }
                  className="w-full h-12 px-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#4F39F6]"
                >
                  <option value="newest">
                    Newest
                  </option>

                  <option value="oldest">
                    Oldest
                  </option>

                  <option value="price-low">
                    Price: Low to High
                  </option>

                  <option value="price-high">
                    Price: High to Low
                  </option>

                  <option value="name">
                    Name A-Z
                  </option>
                </select>

              </div>

              <button
                type="button"
                onClick={() =>
                  setMobileFiltersOpen(
                    false
                  )
                }
                className="w-full mt-7 h-12 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold"
              >
                Apply Filters
              </button>

            </div>
          </div>
        )}

        {/* --------------------------------------------- */}
        {/* ACTIVE FILTERS */}
        {/* --------------------------------------------- */}

        {(searchTerm ||
          category !== 'all' ||
          selectedProductId) && (
          <div className="flex flex-wrap items-center gap-2 mb-7">

            <span className="text-xs text-gray-400 mr-1">
              Active:
            </span>

            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4F39F6]/8 text-[#4F39F6] text-xs font-medium"
              >
                Search: {searchTerm}
                <X className="w-3 h-3" />
              </button>
            )}

            {category !== 'all' && (
              <button
                type="button"
                onClick={() =>
                  handleCategoryChange(
                    'all'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium"
              >
                {category}
                <X className="w-3 h-3" />
              </button>
            )}

            {selectedProductId && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4F39F6]/8 text-[#4F39F6] text-xs font-medium">
                Selected result
                <Check className="w-3 h-3" />
              </span>
            )}

          </div>
        )}

        {/* --------------------------------------------- */}
        {/* PRODUCTS */}
        {/* --------------------------------------------- */}

        {products.length === 0 ? (
          <div className="py-24 text-center">

            <div className="w-16 h-16 mx-auto rounded-2xl bg-white border border-gray-100 flex items-center justify-center shadow-sm">
              <Search className="w-6 h-6 text-gray-300" />
            </div>

            <h2 className="mt-6 text-xl font-semibold text-gray-900">
              No products found
            </h2>

            <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
              {searchTerm
                ? `We couldn't find anything matching "${searchTerm}".`
                : 'Try adjusting your filters to discover more products.'}
            </p>

            {(searchTerm ||
              category !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSearchTerm('');
                  setCategory('all');
                  setSelectedProductId('');
                  router.push(
                    '/shop'
                  );
                }}
                className="mt-7 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
              >
                Clear All Filters
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-10">

            {products.map(
              (product, index) => {
                const productId =
                  product._id ||
                  product.id;

                const isInWishlist =
                  wishlist.includes(
                    productId
                  );

                const minPrice =
                  product.minPrice ||
                  product.price ||
                  0;

                const maxPrice =
                  product.maxPrice ||
                  product.price ||
                  0;

                const hasVariants =
                  minPrice !==
                  maxPrice;

                const totalStock =
                  getTotalStock(
                    product
                  );

                const inStock =
                  isInStock(
                    product
                  );

                const isSelected =
                  index === 0 &&
                  selectedProductId;

                return (
                  <div
                    key={productId}
                    className="group"
                  >

                    {/* IMAGE */}

                    <div
                      className={`relative aspect-square rounded-2xl sm:rounded-3xl bg-white border overflow-hidden ${
                        isSelected
                          ? 'border-[#4F39F6]/40 ring-4 ring-[#4F39F6]/8'
                          : 'border-gray-100'
                      }`}
                    >

                      <Link
                        href={`/product/${productId}`}
                        className="block w-full h-full"
                      >

                        {product.thumbnail ? (
                          <img
                            src={
                              product.thumbnail
                            }
                            alt={
                              product.name
                            }
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-12 h-12 text-gray-200" />
                          </div>
                        )}

                      </Link>

                      {/* Selected */}

                      {isSelected && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#4F39F6] text-white text-[9px] font-semibold uppercase tracking-wider">
                          Selected
                        </div>
                      )}

                      {/* Wishlist */}

                      <button
                        type="button"
                        onClick={() =>
                          toggleWishlist(
                            productId
                          )
                        }
                        disabled={
                          wishlistLoading
                        }
                        aria-label={
                          isInWishlist
                            ? 'Remove from wishlist'
                            : 'Add to wishlist'
                        }
                        className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 ${
                          isInWishlist
                            ? 'bg-white text-[#4F39F6]'
                            : 'bg-white/90 text-gray-500 hover:text-[#4F39F6]'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={
                            isInWishlist
                              ? 'currentColor'
                              : 'none'
                          }
                          strokeWidth={
                            1.8
                          }
                        />
                      </button>

                      {/* Stock */}

                      {!inStock && (
                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-gray-900/85 text-white text-[9px] font-medium">
                          Out of stock
                        </div>
                      )}

                    </div>

                    {/* INFO */}

                    <Link
                      href={`/product/${productId}`}
                      className="block pt-4 px-0.5"
                    >

                      <div className="flex items-center justify-between gap-2">

                        <p className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4F39F6] truncate">
                          {product.category}
                        </p>

                        {inStock && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[9px] text-green-600 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            In stock
                          </span>
                        )}

                      </div>

                      <h3 className="mt-1.5 text-sm sm:text-[15px] font-semibold text-gray-900 line-clamp-1 group-hover:text-[#4F39F6] transition-colors">
                        {product.name}
                      </h3>

                      <div className="mt-2 flex items-baseline gap-1.5">

                        <span className="text-base sm:text-lg font-bold text-gray-950">
                          $
                          {minPrice.toFixed(
                            2
                          )}
                        </span>

                        {hasVariants && (
                          <span className="text-[10px] sm:text-xs text-gray-400">
                            – $
                            {maxPrice.toFixed(
                              2
                            )}
                          </span>
                        )}

                      </div>

                      <div className="mt-2 flex items-center justify-between">

                        <span
                          className={`text-[10px] ${
                            inStock
                              ? 'text-gray-400'
                              : 'text-red-500'
                          }`}
                        >
                          {inStock
                            ? `${totalStock} available`
                            : 'Currently unavailable'}
                        </span>

                        <span className="hidden sm:flex items-center gap-1 text-[10px] font-medium text-gray-400 group-hover:text-[#4F39F6] transition-colors">
                          View
                          <ArrowRight className="w-3 h-3" />
                        </span>

                      </div>

                    </Link>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>
    </main>
  );
}

// -----------------------------------------------------
// PAGE
// -----------------------------------------------------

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

              <div className="h-14 bg-gray-200 rounded-2xl mb-10" />

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">

                {Array.from({
                  length: 8,
                }).map(
                  (_, index) => (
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
                  )
                )}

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