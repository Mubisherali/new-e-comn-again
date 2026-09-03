'use client';

import { Suspense } from 'react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';

// Component that uses useSearchParams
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

  // NEW: ID of the product selected from navbar search suggestions
  const [selectedProductId, setSelectedProductId] = useState(initialSelected);

  const categories = [
    'Electronics',
    'Clothing',
    'Books',
    'Home & Garden',
    'Beauty',
    'Sports',
    'Toys',
    'Other'
  ];

  // Fetch products whenever filters/search/selected product changes
  useEffect(() => {
    fetchProducts();
  }, [searchTerm, category, sort, selectedProductId]);

  // Keep state synchronized with URL
  useEffect(() => {
    const urlCategory = searchParams.get('category');
    const urlSearch = searchParams.get('search');
    const urlSelected = searchParams.get('selected');

    if (urlCategory) {
      setCategory(urlCategory);
    } else {
      setCategory('all');
    }

    if (urlSearch) {
      setSearch(urlSearch);
      setSearchTerm(urlSearch);
    } else {
      setSearch('');
      setSearchTerm('');
    }

    setSelectedProductId(urlSelected || '');
  }, [searchParams]);

  // Fetch wishlist when session exists
  useEffect(() => {
    if (session) {
      fetchWishlist();
    } else {
      setWishlist([]);
    }
  }, [session]);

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

      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();

      if (response.ok && data.success) {
        const fetchedProducts = data.products || [];

        /*
         * NEW:
         * If the user clicked a product from navbar search,
         * move that exact product to the first position.
         *
         * The search query remains whatever the user originally typed.
         */
        if (selectedProductId) {
          const selectedIndex = fetchedProducts.findIndex(
            (product) =>
              String(product._id || product.id) === String(selectedProductId)
          );

          if (selectedIndex > 0) {
            const selectedProduct = fetchedProducts[selectedIndex];

            const reorderedProducts = [
              selectedProduct,
              ...fetchedProducts.slice(0, selectedIndex),
              ...fetchedProducts.slice(selectedIndex + 1)
            ];

            setProducts(reorderedProducts);
          } else {
            setProducts(fetchedProducts);
          }
        } else {
          setProducts(fetchedProducts);
        }
      } else {
        setError(data.message || 'Failed to load products');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();

      if (data.success) {
        const productIds = data.products.map(
          (p) => p._id || p.id
        );

        setWishlist(productIds);
      }
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const trimmedSearch = search.trim();

    setSearchTerm(trimmedSearch);

    const params = new URLSearchParams();

    if (trimmedSearch) {
      params.append('search', trimmedSearch);
    }

    if (category && category !== 'all') {
      params.append('category', category);
    }

    if (sort) {
      params.append('sort', sort);
    }

    // New manual search = remove previously selected product
    router.push(`/shop?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();

      const trimmedSearch = search.trim();

      setSearchTerm(trimmedSearch);

      const params = new URLSearchParams();

      if (trimmedSearch) {
        params.append('search', trimmedSearch);
      }

      if (category && category !== 'all') {
        params.append('category', category);
      }

      if (sort) {
        params.append('sort', sort);
      }

      // New manual search = remove previously selected product
      router.push(`/shop?${params.toString()}`);
    }
  };

  const clearSearch = () => {
    setSearch('');
    setSearchTerm('');
    setSelectedProductId('');

    const params = new URLSearchParams();

    if (category && category !== 'all') {
      params.append('category', category);
    }

    if (sort) {
      params.append('sort', sort);
    }

    router.push(`/shop?${params.toString()}`);
  };

  const toggleWishlist = async (productId) => {
    if (status === 'unauthenticated') {
      alert('Please login to add items to wishlist');
      return;
    }

    setWishlistLoading(true);

    try {
      const isInWishlist = wishlist.includes(productId);

      if (isInWishlist) {
        const response = await fetch(
          `/api/wishlist?productId=${productId}`,
          {
            method: 'DELETE'
          }
        );

        const data = await response.json();

        if (data.success) {
          setWishlist(
            wishlist.filter((id) => id !== productId)
          );
        }
      } else {
        const response = await fetch('/api/wishlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ productId })
        });

        const data = await response.json();

        if (data.success) {
          setWishlist([...wishlist, productId]);
        }
      }
    } catch (error) {
      console.error('Wishlist error:', error);
    } finally {
      setWishlistLoading(false);
    }
  };

  const getTotalStock = (product) => {
    if (product.totalStock !== undefined) {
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
    return getTotalStock(product) > 0;
  };

  const getSearchInfo = () => {
    if (searchTerm) {
      return `Showing results for "${searchTerm}"`;
    }

    if (category && category !== 'all') {
      return `Showing ${category} products`;
    }

    return 'All products';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">
              Loading products...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600">
            Error: {error}
          </p>

          <button
            onClick={fetchProducts}
            className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900">
            <span className="font-semibold">Shop</span> Collection
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            {getSearchInfo()}
          </p>
        </div>

        <p className="text-sm text-gray-400">
          {products.length} product
          {products.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex flex-1 gap-2 min-w-[200px]"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products..."
            className="flex-1 px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
          />

          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            Search
          </button>

          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              className="px-4 py-2.5 text-sm font-medium text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          )}
        </form>

        {/* Category + Sort */}
        <div className="flex gap-3">

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSelectedProductId('');

              const params = new URLSearchParams();

              if (searchTerm) {
                params.append('search', searchTerm);
              }

              if (
                e.target.value &&
                e.target.value !== 'all'
              ) {
                params.append(
                  'category',
                  e.target.value
                );
              }

              if (sort) {
                params.append('sort', sort);
              }

              // Changing category removes selected product
              router.push(`/shop?${params.toString()}`);
            }}
            className="px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
          >
            <option value="all">All Categories</option>

            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setSelectedProductId('');

              const params = new URLSearchParams();

              if (searchTerm) {
                params.append('search', searchTerm);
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

              if (e.target.value) {
                params.append(
                  'sort',
                  e.target.value
                );
              }

              // Changing sort removes selected product
              router.push(`/shop?${params.toString()}`);
            }}
            className="px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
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
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
          <div className="text-5xl mb-4">
            🔍
          </div>

          <p className="text-gray-500 text-lg">
            No products found
          </p>

          <p className="text-sm text-gray-400 mt-1">
            {searchTerm
              ? `Try adjusting your search for "${searchTerm}"`
              : 'Try adjusting your filters'}
          </p>

          {(searchTerm || category !== 'all') && (
            <button
              onClick={() => {
                setSearch('');
                setSearchTerm('');
                setCategory('all');
                setSelectedProductId('');
                router.push('/shop');
              }}
              className="mt-4 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">

          {products.map((product, index) => {
            const productId =
              product._id || product.id;

            const isInWishlist =
              wishlist.includes(productId);

            const minPrice =
              product.minPrice ||
              product.price ||
              0;

            const maxPrice =
              product.maxPrice ||
              product.price ||
              0;

            const hasVariants =
              minPrice !== maxPrice;

            const totalStock =
              getTotalStock(product);

            const inStock =
              isInStock(product);

            return (
              <div
                key={productId}
                className={`group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${
                  index === 0 && selectedProductId
                    ? 'ring-2 ring-indigo-500/20'
                    : ''
                }`}
              >

                {/* Wishlist */}
                <button
                  onClick={() =>
                    toggleWishlist(productId)
                  }
                  disabled={wishlistLoading}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-400 hover:text-red-500 transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110"
                >
                  {isInWishlist
                    ? '❤️'
                    : '🤍'}
                </button>

                {/* Product */}
                <Link
                  href={`/product/${productId}`}
                  className="block"
                >
                  <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">

                    {product.thumbnail ? (
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-5xl text-gray-300">
                        📦
                      </span>
                    )}

                  </div>

                  <div className="p-4">

                    <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                      {product.category}
                    </p>

                    <h3 className="mt-1 text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {product.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-2">

                      <span className="text-lg font-bold text-indigo-600">
                        ${minPrice.toFixed(2)}
                      </span>

                      {hasVariants && (
                        <span className="text-xs text-gray-400">
                          - ${maxPrice.toFixed(2)}
                        </span>
                      )}

                    </div>

                    <div className="mt-2 text-xs">

                      {inStock ? (
                        <span className="text-green-600">
                          ✓ In Stock ({totalStock})
                        </span>
                      ) : (
                        <span className="text-red-500">
                          ✕ Out of Stock
                        </span>
                      )}

                    </div>

                  </div>
                </Link>

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

// Main component with Suspense boundary
export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">

              <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>

              <p className="text-gray-500 text-sm">
                Loading...
              </p>

            </div>
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}