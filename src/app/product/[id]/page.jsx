'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState([]);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState('');
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);

  // Fetch product details
  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  // Fetch wishlist
  useEffect(() => {
    if (session) {
      fetchWishlist();
    }
  }, [session]);

  const fetchProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/products/${id}`);
      const data = await response.json();

      if (data.success) {
        const productData = data.product;
        setProduct(productData);

        if (productData.productType === 'variant' && productData.variants?.length > 0) {
          setSelectedVariant(productData.variants[0]);
        } else if (productData.productType === 'simple') {
          setSelectedVariant(null);
        }

        fetchRelatedProducts(productData.category, productData._id || productData.id);
      } else {
        setError(data.message || 'Product not found');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async (category, excludeId) => {
    try {
      const response = await fetch(
        `/api/products/related?category=${encodeURIComponent(category)}&exclude=${excludeId}&limit=4`
      );
      const data = await response.json();
      if (data.success) {
        setRelatedProducts(data.products || []);
      }
    } catch (error) {
      console.error('Related products error:', error);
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

  const toggleWishlist = async () => {
    if (status === 'unauthenticated') {
      alert('Please login to add items to wishlist');
      return;
    }

    const productId = product._id || product.id;
    const isInWishlist = wishlist.includes(productId);

    try {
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
    }
  };

  const handleVariantChange = (variantIndex) => {
    setSelectedVariant(product.variants[variantIndex]);
    setQuantity(1);
  };

  const handleAddToCart = async () => {
    if (status === 'unauthenticated') {
      alert('Please login to add items to cart');
      return;
    }

    if (product.productType === 'variant' && !selectedVariant) {
      alert('Please select a variant');
      return;
    }

    setAddingToCart(true);
    setCartMessage('');

    try {
      const productId = product._id || product.id;
      
      let variant = {};
      if (product.productType === 'variant') {
        variant = selectedVariant?.attributes || {};
      }
      
      const success = await addToCart(productId, variant, quantity);
      
      if (success) {
        setCartMessage('✅ Product added to cart!');
        setTimeout(() => setCartMessage(''), 3000);
      } else {
        setCartMessage('❌ Failed to add to cart');
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      setCartMessage('❌ Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  // Image navigation
  const nextImage = () => {
    const images = getAllImages();
    setSelectedImage((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    const images = getAllImages();
    setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
  };

  // Zoom handler
  const handleMouseMove = (e) => {
    if (!imageRef.current) return;
    
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => setIsZoomed(true);
  const handleMouseLeave = () => setIsZoomed(false);

  // Get all images
  const getAllImages = () => {
    const images = [];
    if (product?.thumbnail) images.push(product.thumbnail);
    if (product?.gallery && product.gallery.length > 0) {
      images.push(...product.gallery);
    }
    return images;
  };

  // ✅ Helper to get variant display name - FIXED
  const getVariantDisplayName = (variant) => {
    if (!variant?.attributes) return null;
    
    // ✅ Handle Mongoose Map
    let attrs = variant.attributes;
    if (attrs && typeof attrs === 'object' && attrs.toObject) {
      attrs = attrs.toObject();
    }
    // Handle plain object
    if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
      const values = Object.values(attrs);
      return values.length > 0 ? values.join(' / ') : null;
    }
    return null;
  };

  // ✅ Helper to get attribute keys - FIXED
  const getAttributeKeys = () => {
    if (!product?.variants?.length) return [];
    const firstVariant = product.variants[0];
    if (!firstVariant?.attributes) return [];
    
    let attrs = firstVariant.attributes;
    if (attrs && typeof attrs === 'object' && attrs.toObject) {
      attrs = attrs.toObject();
    }
    if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
      return Object.keys(attrs);
    }
    return [];
  };

  // ✅ Helper to get attribute value from variant - FIXED
  const getAttributeValue = (variant, key) => {
    if (!variant?.attributes) return 'N/A';
    
    let attrs = variant.attributes;
    if (attrs && typeof attrs === 'object' && attrs.toObject) {
      attrs = attrs.toObject();
    }
    if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
      return attrs[key] || 'N/A';
    }
    return 'N/A';
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p style={{ color: '#c62828' }}>{error || 'Product not found'}</p>
        <Link href="/shop" style={{ color: '#007bff', textDecoration: 'underline' }}>
          Back to Shop
        </Link>
      </div>
    );
  }

  const productId = product._id || product.id;
  const isInWishlist = wishlist.includes(productId);
  const images = getAllImages();

  let currentPrice = 0;
  let currentStock = 0;
  let isVariantProduct = product.productType === 'variant';

  if (isVariantProduct) {
    if (selectedVariant) {
      currentPrice = selectedVariant.price || 0;
      currentStock = selectedVariant.stock || 0;
    } else {
      currentPrice = product.minPrice || 0;
      currentStock = 0;
    }
  } else {
    currentPrice = product.price || 0;
    currentStock = product.stock || 0;
  }

  // ✅ Get attribute keys from first variant
  const attributeKeys = getAttributeKeys();

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      {/* Back Button */}
      <Link href="/shop" style={{ display: 'inline-block', marginBottom: '20px', color: '#007bff', textDecoration: 'none' }}>
        ← Back to Shop
      </Link>

      {/* Product Main Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '40px' }}>
        {/* Images */}
        <div>
          <div 
            style={{ 
              position: 'relative', 
              overflow: 'hidden',
              borderRadius: '8px',
              border: '1px solid #eee',
            }}
          >
            <div
              ref={imageRef}
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'zoom-in' }}
            >
              {images.length > 0 && (
                <img
                  src={images[selectedImage] || images[0]}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '400px',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.2s ease',
                  }}
                />
              )}
            </div>

            {/* Zoom Lens */}
            {isZoomed && images.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  background: `url(${images[selectedImage]}) no-repeat`,
                  backgroundSize: '200% 200%',
                  backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  opacity: 0.9,
                  borderRadius: '8px',
                  border: '2px solid #007bff',
                  boxShadow: '0 0 20px rgba(0,123,255,0.3)',
                }}
              />
            )}

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '10px',
                    transform: 'translateY(-50%)',
                    background: 'rgba(255,255,255,0.8)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    fontSize: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: 'all 0.2s ease',
                    zIndex: 5,
                  }}
                >
                  ‹
                </button>
                <button
                  onClick={nextImage}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '10px',
                    transform: 'translateY(-50%)',
                    background: 'rgba(255,255,255,0.8)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    fontSize: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    transition: 'all 0.2s ease',
                    zIndex: 5,
                  }}
                >
                  ›
                </button>

                <div style={{
                  position: 'absolute',
                  bottom: '10px',
                  right: '10px',
                  background: 'rgba(0,0,0,0.6)',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  zIndex: 5,
                }}>
                  {selectedImage + 1} / {images.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
              {images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`${product.name} ${index + 1}`}
                  onClick={() => setSelectedImage(index)}
                  style={{
                    width: '80px',
                    height: '80px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    border: selectedImage === index ? '3px solid #007bff' : '1px solid #ddd',
                    opacity: selectedImage === index ? 1 : 0.6,
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 style={{ fontSize: '28px', marginBottom: '10px' }}>{product.name}</h1>
          
          <p style={{ color: '#666', marginBottom: '10px' }}>
            Category: <span style={{ fontWeight: '600' }}>{product.category}</span>
          </p>

          <div style={{ marginBottom: '10px' }}>
            <span style={{
              background: product.productType === 'simple' ? '#e8f5e9' : '#e3f2fd',
              color: product.productType === 'simple' ? '#2e7d32' : '#1565c0',
              padding: '2px 12px',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: '600',
              textTransform: 'capitalize',
            }}>
              {product.productType === 'simple' ? 'Simple Product' : 'Variant Product'}
            </span>
          </div>

          {/* Price */}
          <div style={{ marginBottom: '15px' }}>
            {product.discount > 0 ? (
              <>
                <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                  ${(currentPrice - (currentPrice * product.discount / 100)).toFixed(2)}
                </span>
                <span style={{ fontSize: '18px', color: '#999', textDecoration: 'line-through', marginLeft: '10px' }}>
                  ${currentPrice.toFixed(2)}
                </span>
                <span style={{
                  fontSize: '14px',
                  background: '#ffc107',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontWeight: '600',
                  marginLeft: '10px'
                }}>
                  -{product.discount}%
                </span>
              </>
            ) : (
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>
                ${currentPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* ✅ Variant Selection - FIXED */}
          {isVariantProduct && product.variants && product.variants.length > 1 && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ marginBottom: '10px' }}>Select Variant:</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {product.variants.map((variant, index) => {
                  const isSelected = selectedVariant === variant;
                  const displayName = getVariantDisplayName(variant) || `Variant ${index + 1}`;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => handleVariantChange(index)}
                      style={{
                        padding: '8px 16px',
                        border: isSelected ? '2px solid #007bff' : '1px solid #ddd',
                        borderRadius: '4px',
                        background: isSelected ? '#e3f2fd' : 'white',
                        cursor: 'pointer',
                        fontWeight: isSelected ? '600' : 'normal',
                        transition: 'all 0.2s',
                      }}
                    >
                      {displayName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ✅ Attribute Display - FIXED */}
          {isVariantProduct && selectedVariant && attributeKeys.length > 0 && (
            <div style={{ marginBottom: '15px', background: '#f9f9f9', padding: '12px', borderRadius: '4px' }}>
              {attributeKeys.map((key) => {
                const value = getAttributeValue(selectedVariant, key);
                return (
                  <div key={key} style={{ marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600' }}>{key}:</span>{' '}
                    <span>{value}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stock Status */}
          <div style={{ marginBottom: '15px' }}>
            {currentStock > 0 ? (
              <span style={{ color: '#2e7d32', fontWeight: '600' }}>
                ✓ In Stock ({currentStock} available)
              </span>
            ) : (
              <span style={{ color: '#c62828', fontWeight: '600' }}>
                ✕ Out of Stock
              </span>
            )}
          </div>

          {/* Description */}
          <p style={{ color: '#555', lineHeight: '1.6', marginBottom: '20px' }}>
            {product.description}
          </p>

          {/* Quantity */}
          {currentStock > 0 && (
            <div style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label style={{ fontWeight: '600' }}>Quantity:</label>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{
                  padding: '5px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                -
              </button>
              <span style={{ minWidth: '30px', textAlign: 'center' }}>{quantity}</span>
              <button
                onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                style={{
                  padding: '5px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                +
              </button>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || currentStock === 0}
              style={{
                flex: '1',
                padding: '12px 30px',
                background: currentStock > 0 ? '#007bff' : '#ccc',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: currentStock > 0 ? 'pointer' : 'not-allowed',
                minWidth: '150px'
              }}
            >
              {addingToCart ? 'Adding...' : currentStock > 0 ? 'Add to Carttt' : 'Out of Stock'}
            </button>

            <button
              onClick={toggleWishlist}
              style={{
                padding: '12px 20px',
                background: 'white',
                border: '2px solid #ddd',
                borderRadius: '4px',
                fontSize: '20px',
                cursor: 'pointer',
                transition: 'transform 0.2s'
              }}
            >
              {isInWishlist ? '❤️' : '🤍'}
            </button>
          </div>

          {cartMessage && (
            <div style={{
              marginTop: '15px',
              padding: '10px',
              background: cartMessage.includes('✅') ? '#e8f5e9' : '#ffebee',
              color: cartMessage.includes('✅') ? '#2e7d32' : '#c62828',
              borderRadius: '4px'
            }}>
              {cartMessage}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Related Products</h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            {relatedProducts.map((item) => {
              const itemId = item._id || item.id;
              return (
                <Link
                  key={itemId}
                  href={`/product/${itemId}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div style={{
                    border: '1px solid #eee',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    transition: 'box-shadow 0.2s',
                    height: '100%'
                  }}>
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover'
                        }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '150px',
                        background: '#f5f5f5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#999'
                      }}>
                        No Image
                      </div>
                    )}
                    <div style={{ padding: '12px' }}>
                      <h4 style={{
                        margin: '0 0 5px 0',
                        fontSize: '14px',
                        fontWeight: '600',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {item.name}
                      </h4>
                      <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#007bff' }}>
                        ${item.minPrice?.toFixed(2) || item.price?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}