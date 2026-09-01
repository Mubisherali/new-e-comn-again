'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';

export default function ShopPage() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(initialSearch);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('newest');
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Beauty', 'Sports', 'Toys', 'Other'];

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, category, sort]);

  useEffect(() => {
    const urlCategory = searchParams.get('category');
    const urlSearch = searchParams.get('search');
    if (urlCategory) setCategory(urlCategory);
    if (urlSearch) {
      setSearch(urlSearch);
      setSearchTerm(urlSearch);
    }
  }, [searchParams]);

  useEffect(() => {
    if (session) {
      fetchWishlist();
    }
  }, [session]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (category && category !== 'all') params.append('category', category);
      if (sort) params.append('sort', sort);

      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();

      if (response.ok && data.success) {
        setProducts(data.products || []);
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
        const productIds = data.products.map(p => p._id || p.id);
        setWishlist(productIds);
      }
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      setSearchTerm(search);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category && category !== 'all') params.append('category', category);
      if (sort) params.append('sort', sort);
      router.push(`/shop?${params.toString()}`);
      setIsSearchOpen(false);
    }
  };

  const clearSearch = () => {
    setSearch('');
    setSearchTerm('');
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (sort) params.append('sort', sort);
    router.push(`/shop?${params.toString()}`);
    setIsSearchOpen(false);
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (category && category !== 'all') params.append('category', category);
    if (sort) params.append('sort', sort);
    router.push(`/shop?${params.toString()}`);
    setIsFilterOpen(false);
    fetchProducts();
  };

  const clearAllFilters = () => {
    setSearch('');
    setSearchTerm('');
    setCategory('all');
    setSort('newest');
    router.push('/shop');
    setIsFilterOpen(false);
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
        const response = await fetch(`/api/wishlist?productId=${productId}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        if (data.success) {
          setWishlist(wishlist.filter(id => id !== productId));
        }
      } else {
        const response = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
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
    if (product.totalStock !== undefined) return product.totalStock;
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
    }
    return product.stock || 0;
  };

  const isInStock = (product) => getTotalStock(product) > 0;

  const getSearchInfo = () => {
    if (searchTerm) return `Showing results for "${searchTerm}"`;
    if (category && category !== 'all') return `Showing ${category} products`;
    return 'All products';
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5  sm:px-8 lg:px-12 py-8">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">Loading products...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600">Error: {error}</p>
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
    <div className="max-w-7xl mx-auto px-5 pt-30 sm:px-8 lg:px-12 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900">
            <span className="font-semibold">Shop</span> Collection
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{getSearchInfo()}</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-gray-400 hidden sm:block">
            {products.length} product{products.length !== 1 ? 's' : ''}
          </p>
          {/* Search Icon */}
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-indigo-300 transition-colors"
          >
            <Search className="w-5 h-5 text-gray-600" />
          </button>
          {/* Filter Icon */}
          <button
            onClick={() => setIsFilterOpen(true)}
            className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 hover:bg-gray-100 hover:border-indigo-300 transition-colors relative"
          >
            <SlidersHorizontal className="w-5 h-5 text-gray-600" />
            {(category !== 'all' || sort !== 'newest' || searchTerm) && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-600 rounded-full border-2 border-white"></span>
            )}
          </button>
        </div>
      </div>

      {/* Search Bar (Expandable) */}
      {isSearchOpen && (
        <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-200">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, categories..."
              className="flex-1 px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              autoFocus
            />
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                className="px-4 py-2.5 text-sm font-medium text-white bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsSearchOpen(false)}
              className="p-2.5 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>
      )}

      {/* Products Grid - 5 columns */}
      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-500 text-lg">No products found</p>
          <p className="text-sm text-gray-400 mt-1">
            {searchTerm ? `Try adjusting your search for "${searchTerm}"` : 'Try adjusting your filters'}
          </p>
          {(searchTerm || category !== 'all' || sort !== 'newest') && (
            <button
              onClick={clearAllFilters}
              className="mt-4 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {products.map((product) => {
            const productId = product._id || product.id;
            const isInWishlist = wishlist.includes(productId);
            const minPrice = product.minPrice || product.price || 0;
            const maxPrice = product.maxPrice || product.price || 0;
            const hasVariants = minPrice !== maxPrice;
            const totalStock = getTotalStock(product);
            const inStock = isInStock(product);

            return (
              <div
                key={productId}
                className="group relative bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
              >
                <button
                  onClick={() => toggleWishlist(productId)}
                  disabled={wishlistLoading}
                  className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-400 hover:text-red-500 transition-all duration-200 opacity-0 group-hover:opacity-100 hover:scale-110"
                >
                  {isInWishlist ? '❤️' : '🤍'}
                </button>

                <Link href={`/product/${productId}`} className="block">
                  <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden p-3">
                    {product.thumbnail ? (
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-4xl text-gray-300">📦</span>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-[9px] font-medium uppercase tracking-wider text-gray-400 truncate">
                      {product.category}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-gray-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {product.name}
                    </h3>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="text-base font-bold text-indigo-600">
                        ${minPrice.toFixed(2)}
                      </span>
                      {hasVariants && (
                        <span className="text-[10px] text-gray-400">
                          - ${maxPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 text-[10px]">
                      {inStock ? (
                        <span className="text-green-600">✓ In Stock</span>
                      ) : (
                        <span className="text-red-500">✕ Out of Stock</span>
                      )}
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Modal */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIsFilterOpen(false)}>
          <div
            className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Filter className="w-5 h-5 text-indigo-600" />
                Filters
              </h2>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort Filter */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>

            {/* Active Filters Summary */}
            {(category !== 'all' || sort !== 'newest' || searchTerm) && (
              <div className="mb-6 p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-2">Active Filters:</p>
                <div className="flex flex-wrap gap-2">
                  {category !== 'all' && (
                    <span className="px-3 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full flex items-center gap-1">
                      {category}
                      <button onClick={() => setCategory('all')} className="hover:text-indigo-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {sort !== 'newest' && (
                    <span className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full flex items-center gap-1">
                      {sort.replace('-', ' ')}
                      <button onClick={() => setSort('newest')} className="hover:text-blue-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {searchTerm && (
                    <span className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded-full flex items-center gap-1">
                      "{searchTerm}"
                      <button onClick={clearSearch} className="hover:text-gray-900">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={applyFilters}
                className="flex-1 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Apply Filters
              </button>
              <button
                onClick={clearAllFilters}
                className="px-6 py-3 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}