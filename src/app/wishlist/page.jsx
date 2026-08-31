'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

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
  }, [session, status, router]);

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
      const response = await fetch(`/api/wishlist?productId=${productId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (data.success) {
        setProducts(products.filter(p => (p._id || p.id) !== productId));
        setWishlist({
          ...wishlist,
          products: wishlist.products.filter(id => id !== productId),
          totalItems: wishlist.totalItems - 1,
        });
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

  // ✅ Calculate total stock from variants
  const getTotalStock = (product) => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce((total, variant) => total + (variant.stock || 0), 0);
    }
    return product.stock || 0;
  };

  // ✅ Check if product is in stock
  const isInStock = (product) => {
    return getTotalStock(product) > 0;
  };

  if (status === 'loading' || loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading wishlist...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p style={{ color: '#c62828' }}>Error: {error}</p>
        <button
          onClick={fetchWishlist}
          style={{
            marginTop: '10px',
            padding: '8px 20px',
            background: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>My Wishlist</h2>
        <span style={{ color: '#666', fontSize: '14px' }}>
          {products.length} item{products.length !== 1 ? 's' : ''}
        </span>
      </div>

      {products.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#f9f9f9',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '18px', color: '#666' }}>Your wishlist is empty</p>
          <Link
            href="/shop"
            style={{
              display: 'inline-block',
              marginTop: '15px',
              padding: '10px 30px',
              background: '#007bff',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: '4px'
            }}
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '20px'
        }}>
          {products.map((product) => {
            const productId = product._id || product.id;
            
            // ✅ Get price display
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
                {/* Remove Button */}
                <button
                  onClick={() => removeFromWishlist(productId)}
                  disabled={removing === productId}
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
                    color: '#c62828'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {removing === productId ? '⏳' : '✕'}
                </button>

                <Link
                  href={`/product/${productId}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {/* ✅ Thumbnail */}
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
                  ) : product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0]}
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

                    {/* ✅ Price Range */}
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

                    {/* ✅ Stock Status */}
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