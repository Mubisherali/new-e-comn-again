'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function ShopPage() {
  const { data: session, status } = useSession();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Beauty', 'Sports', 'Toys', 'Other'];

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, category, sort]);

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
      if (category !== 'all') params.append('category', category);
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

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchTerm(search);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setSearchTerm(search);
    }
  };

  const clearSearch = () => {
    setSearch('');
    setSearchTerm('');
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

  // ✅ Get total stock (from API or calculate)
  const getTotalStock = (product) => {
    // If API already provided totalStock
    if (product.totalStock !== undefined) {
      return product.totalStock;
    }
    // Fallback: calculate from variants
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
    }
    return product.stock || 0;
  };

  // ✅ Check if product is in stock
  const isInStock = (product) => {
    return getTotalStock(product) > 0;
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p style={{ color: '#c62828' }}>Error: {error}</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <h2>Shop</h2>

      {/* Filters */}
      <div style={{ marginBottom: '30px', display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', flex: '1', minWidth: '200px' }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search products..."
            style={{
              flex: 1,
              padding: '10px 15px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '16px'
            }}
          />
          <button
            type="submit"
            style={{
              padding: '10px 20px',
              background: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              style={{
                padding: '10px 15px',
                background: '#dc3545',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Clear
            </button>
          )}
        </form>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{
            padding: '10px 15px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '16px',
            minWidth: '150px'
          }}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{
            padding: '10px 15px',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '16px',
            minWidth: '150px'
          }}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name A-Z</option>
        </select>
      </div>

      <p>{products.length} product{products.length !== 1 ? 's' : ''} found</p>

      {products.length === 0 ? (
        <p style={{ marginTop: '20px' }}>No products found.</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '20px',
          marginTop: '20px'
        }}>
          {products.map((product) => {
            const productId = product._id || product.id;
            const isInWishlist = wishlist.includes(productId);
            
            // Get price display
            const minPrice = product.minPrice || product.price || 0;
            const maxPrice = product.maxPrice || product.price || 0;
            const hasVariants = minPrice !== maxPrice;
            
            // ✅ Get total stock
            const totalStock = getTotalStock(product);
            const inStock = isInStock(product);

            return (
              <div
                key={productId}
                style={{
                  border: '1px solid #eee',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s',
                  position: 'relative',
                  height: '100%',
                  background: 'white'
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
              >
                {/* Wishlist Heart */}
                <button
                  onClick={() => toggleWishlist(productId)}
                  disabled={wishlistLoading}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    cursor: 'pointer',
                    fontSize: '18px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: '10',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {isInWishlist ? '❤️' : '🤍'}
                </button>

                <Link
                  href={`/product/${productId}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {/* Thumbnail */}
                  {product.thumbnail ? (
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '100%',
                      height: '200px',
                      background: '#f5f5f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#999'
                    }}>
                      No Image
                    </div>
                  )}

                  <div style={{ padding: '15px' }}>
                    {/* Product Name */}
                    <h3 style={{
                      margin: '0 0 6px 0',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#333',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {product.name}
                    </h3>

                    {/* Category */}
                    <p style={{
                      margin: '0 0 8px 0',
                      fontSize: '12px',
                      color: '#999',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {product.category}
                    </p>

                    {/* Price */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#007bff' }}>
                        ${minPrice.toFixed(2)}
                      </span>
                      {hasVariants && (
                        <span style={{ fontSize: '14px', color: '#999' }}>
                          - ${maxPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    {/* ✅ Stock Status - Fixed */}
                    <div style={{ marginTop: '8px', fontSize: '12px' }}>
                      {inStock ? (
                        <span style={{ color: '#2e7d32' }}>✓ In Stock ({totalStock} available)</span>
                      ) : (
                        <span style={{ color: '#c62828' }}>✕ Out of Stock</span>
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