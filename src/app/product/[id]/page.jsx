'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Heart, 
  Minus, 
  Plus, 
  CheckCircle, 
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Share2
} from 'lucide-react';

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
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState([]);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showCartPopup, setShowCartPopup] = useState(false);
  const [cartPopupItem, setCartPopupItem] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [imageDirection, setImageDirection] = useState(0);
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
          const firstVariant = productData.variants[0];
          let attrs = firstVariant.attributes;
          if (attrs && typeof attrs === 'object' && attrs.toObject) {
            attrs = attrs.toObject();
          }
          if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
            setSelectedAttributes(attrs);
          }
          setSelectedVariant(firstVariant);
        } else if (productData.productType === 'simple') {
          setSelectedVariant(null);
          setSelectedAttributes({});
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

  const getUniqueAttributeValues = (variants, attributeKey) => {
    if (!variants || variants.length === 0) return [];
    const values = variants.map(variant => {
      let attrs = variant.attributes;
      if (attrs && typeof attrs === 'object' && attrs.toObject) {
        attrs = attrs.toObject();
      }
      if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
        return attrs[attributeKey] || null;
      }
      return null;
    }).filter(v => v !== null);
    return [...new Set(values)];
  };

  const getAllAttributeKeys = (variants) => {
    if (!variants || variants.length === 0) return [];
    const firstVariant = variants[0];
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

  const findVariantByAttributes = (variants, selectedAttrs) => {
    return variants.find(variant => {
      let attrs = variant.attributes;
      if (attrs && typeof attrs === 'object' && attrs.toObject) {
        attrs = attrs.toObject();
      }
      if (attrs && typeof attrs === 'object' && !Array.isArray(attrs)) {
        return Object.keys(selectedAttrs).every(key => attrs[key] === selectedAttrs[key]);
      }
      return false;
    });
  };

  const handleAttributeSelect = (key, value) => {
    const newSelected = { ...selectedAttributes, [key]: value };
    setSelectedAttributes(newSelected);

    const matchingVariant = findVariantByAttributes(product.variants, newSelected);
    if (matchingVariant) {
      setSelectedVariant(matchingVariant);
      setQuantity(1);
    }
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

    try {
      const productId = product._id || product.id;
      let variant = {};
      if (product.productType === 'variant') {
        variant = selectedVariant?.attributes || {};
      }

      const success = await addToCart(productId, variant, quantity);

      if (success) {
        setCartPopupItem({
          name: product.name,
          thumbnail: product.thumbnail,
          quantity,
          price: currentPrice,
          variant: variant,
        });
        setShowCartPopup(true);
        setTimeout(() => setShowCartPopup(false), 4000);
      }
    } catch (error) {
      console.error('Add to cart error:', error);
    } finally {
      setAddingToCart(false);
    }
  };

  const nextImage = () => {
    const images = getAllImages();
    setImageDirection(1);
    setSelectedImage((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    const images = getAllImages();
    setImageDirection(-1);
    setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const handleMouseEnter = () => setIsZoomed(true);
  const handleMouseLeave = () => setIsZoomed(false);

  const getAllImages = () => {
    const images = [];
    if (product?.thumbnail) images.push(product.thumbnail);
    if (product?.gallery && product.gallery.length > 0) {
      images.push(...product.gallery);
    }
    return images;
  };

  // Animation variants
  const imageVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { type: 'spring', stiffness: 300, damping: 30, duration: 0.4 },
    },
    exit: (direction) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      scale: 0.95,
      transition: { duration: 0.3 },
    }),
  };

  const popupVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.9 },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: { type: 'spring', stiffness: 300, damping: 25 }
    },
    exit: { 
      opacity: 0, 
      y: 20, 
      scale: 0.9,
      transition: { duration: 0.3 }
    },
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="flex items-center justify-center py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
          />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <p className="text-red-600">{error || 'Product not found'}</p>
        <Link href="/shop" className="text-indigo-600 hover:underline">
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

  const attributeKeys = getAllAttributeKeys(product.variants || []);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link href="/shop" className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors mb-6 group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Shop
        </Link>
      </motion.div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
        {/* Images Section */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
            <div
              ref={imageRef}
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              className="cursor-zoom-in relative"
            >
              <AnimatePresence custom={imageDirection} mode="wait">
                <motion.img
                  key={selectedImage}
                  custom={imageDirection}
                  variants={imageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  src={images[selectedImage] || images[0]}
                  alt={product.name}
                  className="w-full h-[450px] object-cover"
                />
              </AnimatePresence>
            </div>

            {/* Zoom Lens */}
            {isZoomed && images.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none rounded-xl border-2 border-indigo-500 shadow-lg"
                style={{
                  background: `url(${images[selectedImage]}) no-repeat`,
                  backgroundSize: '200% 200%',
                  backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                }}
              />
            )}

            {/* Navigation Arrows */}
            {images.length > 1 && (
              <>
                <motion.button
                  whileHover={{ scale: 1.1, backgroundColor: 'white' }}
                  whileTap={{ scale: 0.9 }}
                  onClick={prevImage}
                  className="absolute top-1/2 left-3 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-xl shadow-md transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1, backgroundColor: 'white' }}
                  whileTap={{ scale: 0.9 }}
                  onClick={nextImage}
                  className="absolute top-1/2 right-3 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white flex items-center justify-center text-xl shadow-md transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full"
                >
                  {selectedImage + 1} / {images.length}
                </motion.div>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex gap-2 mt-3 flex-wrap"
            >
              {images.map((img, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedImage(index)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === index
                      ? 'border-indigo-500 shadow-md'
                      : 'border-gray-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" />
                </motion.button>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Details Section */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

          <p className="text-gray-500 text-sm mb-3">
            Category: <span className="font-medium text-gray-700">{product.category}</span>
          </p>

          {/* Product Type Badge */}
          <div className="mb-4">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
              product.productType === 'simple'
                ? 'bg-green-100 text-green-700'
                : 'bg-blue-100 text-blue-700'
            }`}>
              {product.productType === 'simple' ? 'Simple Product' : 'Variant Product'}
            </span>
          </div>

          {/* Price */}
          <div className="mb-4">
            {product.discount > 0 ? (
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-indigo-600">
                  ${(currentPrice - (currentPrice * product.discount / 100)).toFixed(2)}
                </span>
                <span className="text-lg text-gray-400 line-through">${currentPrice.toFixed(2)}</span>
                <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded">
                  -{product.discount}%
                </span>
              </div>
            ) : (
              <span className="text-3xl font-bold text-indigo-600">${currentPrice.toFixed(2)}</span>
            )}
          </div>

          {/* Variant Selectors */}
          {isVariantProduct && product.variants && product.variants.length > 1 && (
            <div className="mb-5">
              {attributeKeys.map((key) => {
                const uniqueValues = getUniqueAttributeValues(product.variants, key);
                const currentValue = selectedAttributes[key] || uniqueValues[0] || '';
                const isColor = key.toLowerCase() === 'color';

                return (
                  <div key={key} className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 capitalize">{key}:</h4>
                    <div className="flex flex-wrap gap-2">
                      {uniqueValues.map((value) => {
                        const isSelected = currentValue === value;
                        return (
                          <motion.button
                            key={value}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAttributeSelect(key, value)}
                            className={`
                              ${isColor ? 'w-10 h-10 p-0.5 rounded-full' : 'px-4 py-2 rounded-lg'}
                              border-2 transition-all text-sm font-medium capitalize
                              ${isSelected
                                ? 'border-indigo-500 shadow-md'
                                : 'border-gray-200 hover:border-gray-400'
                              }
                              ${isColor ? 'flex items-center justify-center' : ''}
                            `}
                          >
                            {isColor ? (
                              <span className="w-full h-full rounded-full block" style={{ backgroundColor: value }} />
                            ) : (
                              value
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Attribute Summary */}
          {isVariantProduct && selectedVariant && attributeKeys.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm">
              <span className="font-medium text-gray-600">Selected: </span>
              {attributeKeys.map((key, index) => {
                const value = selectedAttributes[key] || 'N/A';
                const isColor = key.toLowerCase() === 'color';
                return (
                  <span key={key} className="ml-3">
                    <span className="font-medium">{key}:</span>{' '}
                    {isColor ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full inline-block" style={{ backgroundColor: value }} />
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {/* Stock Status */}
          <div className="mb-4">
            {currentStock > 0 ? (
              <span className="text-green-600 font-medium">✓ In Stock ({currentStock} available)</span>
            ) : (
              <span className="text-red-500 font-medium">✕ Out of Stock</span>
            )}
          </div>

          {/* Description */}
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Description</h2>
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
          </div>

          {/* Quantity */}
          {currentStock > 0 && (
            <div className="flex items-center gap-4 mb-5">
              <label className="font-medium text-gray-700">Quantity:</label>
              <div className="flex items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </motion.button>
                <motion.span
                  key={quantity}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-12 text-center font-medium"
                >
                  {quantity}
                </motion.span>
                <motion.button
                  whileTap={{ scale: 0.8 }}
                  onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                  className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAddToCart}
              disabled={addingToCart || currentStock === 0}
              className={`flex-1 min-w-[150px] px-6 py-3 rounded-xl font-semibold text-white transition-all ${
                currentStock > 0
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
            >
              {addingToCart ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  Adding...
                </span>
              ) : currentStock > 0 ? (
                'Add to Cart'
              ) : (
                'Out of Stock'
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleWishlist}
              className="px-5 py-3 rounded-xl border-2 border-gray-200 hover:border-red-300 transition-all text-2xl"
            >
              {isInWishlist ? '❤️' : '🤍'}
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {relatedProducts.map((item) => {
              const itemId = item._id || item.id;
              return (
                <motion.div
                  key={itemId}
                  whileHover={{ y: -8, transition: { type: 'spring', stiffness: 300 } }}
                  className="group"
                >
                  <Link href={`/product/${itemId}`} className="block bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-gray-300 text-4xl">📦</div>
                    )}
                    <div className="p-4">
                      <h4 className="font-semibold text-gray-800 truncate">{item.name}</h4>
                      <span className="text-indigo-600 font-bold">
                        ${item.minPrice?.toFixed(2) || item.price?.toFixed(2) || '0.00'}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ✅ Added to Cart Popup */}
      <AnimatePresence>
        {showCartPopup && cartPopupItem && (
          <motion.div
            variants={popupVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed bottom-6 right-6 z-50 max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200 p-5"
          >
            <div className="flex items-start gap-4">
              {/* Product Image */}
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                <img
                  src={cartPopupItem.thumbnail || '/placeholder.jpg'}
                  alt={cartPopupItem.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="font-medium text-green-600">Added to Cart!</span>
                </div>
                <p className="text-sm font-semibold text-gray-800 truncate mt-1">{cartPopupItem.name}</p>
                <p className="text-xs text-gray-500">
                  Qty: {cartPopupItem.quantity} × ${cartPopupItem.price?.toFixed(2) || '0.00'}
                </p>
              </div>

              <button
                onClick={() => setShowCartPopup(false)}
                className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
              <Link
                href="/cart"
                className="flex-1 px-4 py-2 text-center text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/shop"
                className="flex-1 px-4 py-2 text-center text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}