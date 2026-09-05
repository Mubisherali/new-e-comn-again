'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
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
  Share2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Package,
} from 'lucide-react';

export default function ProductDetailsPage() {
  const { id } = useParams();

  const { data: session, status } = useSession();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedAttributes, setSelectedAttributes] =
    useState({});

  const [quantity, setQuantity] = useState(1);

  const [wishlist, setWishlist] = useState([]);

  const [addingToCart, setAddingToCart] =
    useState(false);

  const [showCartPopup, setShowCartPopup] =
    useState(false);

  const [cartPopupItem, setCartPopupItem] =
    useState(null);

  const [isZoomed, setIsZoomed] =
    useState(false);

  const [zoomPosition, setZoomPosition] =
    useState({ x: 0, y: 0 });

  const [imageDirection, setImageDirection] =
    useState(0);

  const imageRef = useRef(null);

  // -----------------------------------------------------
  // FETCH PRODUCT
  // -----------------------------------------------------

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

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
  // PRODUCT API
  // -----------------------------------------------------

  const fetchProduct = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/products/${id}`
      );

      const data = await response.json();

      if (data.success) {
        const productData = data.product;

        setProduct(productData);

        if (
          productData.productType === 'variant' &&
          productData.variants?.length > 0
        ) {
          const firstVariant =
            productData.variants[0];

          let attrs =
            firstVariant.attributes;

          if (
            attrs &&
            typeof attrs === 'object' &&
            attrs.toObject
          ) {
            attrs = attrs.toObject();
          }

          if (
            attrs &&
            typeof attrs === 'object' &&
            !Array.isArray(attrs)
          ) {
            setSelectedAttributes(attrs);
          }

          setSelectedVariant(firstVariant);
        } else {
          setSelectedVariant(null);
          setSelectedAttributes({});
        }

        fetchRelatedProducts(
          productData.category,
          productData._id ||
          productData.id
        );
      } else {
        setError(
          data.message ||
          'Product not found'
        );
      }
    } catch (error) {
      console.error(
        'Fetch error:',
        error
      );

      setError(
        'Failed to load product'
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------
  // RELATED PRODUCTS
  // -----------------------------------------------------

  const fetchRelatedProducts = async (
    category,
    excludeId
  ) => {
    try {
      const response = await fetch(
        `/api/products/related?category=${encodeURIComponent(
          category
        )}&exclude=${excludeId}&limit=4`
      );

      const data = await response.json();

      if (data.success) {
        setRelatedProducts(
          data.products || []
        );
      }
    } catch (error) {
      console.error(
        'Related products error:',
        error
      );
    }
  };

  // -----------------------------------------------------
  // WISHLIST
  // -----------------------------------------------------

  const fetchWishlist = async () => {
    try {
      const response = await fetch(
        '/api/wishlist'
      );

      const data =
        await response.json();

      if (data.success) {
        const productIds =
          data.products.map(
            (p) => p._id || p.id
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

  const toggleWishlist = async () => {
    if (status === 'unauthenticated') {
      alert(
        'Please login to add items to wishlist'
      );
      return;
    }

    const productId =
      product._id || product.id;

    const isInWishlist =
      wishlist.includes(productId);

    try {
      if (isInWishlist) {
        const response = await fetch(
          `/api/wishlist?productId=${productId}`,
          {
            method: 'DELETE',
          }
        );

        const data =
          await response.json();

        if (data.success) {
          setWishlist(
            (current) =>
              current.filter(
                (item) =>
                  item !== productId
              )
          );
        }
      } else {
        const response = await fetch(
          '/api/wishlist',
          {
            method: 'POST',
            headers: {
              'Content-Type':
                'application/json',
            },
            body: JSON.stringify({
              productId,
            }),
          }
        );

        const data =
          await response.json();

        if (data.success) {
          setWishlist(
            (current) => [
              ...current,
              productId,
            ]
          );
        }
      }
    } catch (error) {
      console.error(
        'Wishlist error:',
        error
      );
    }
  };

  // -----------------------------------------------------
  // VARIANTS
  // -----------------------------------------------------

  const getUniqueAttributeValues = (
    variants,
    attributeKey
  ) => {
    if (
      !variants ||
      variants.length === 0
    ) {
      return [];
    }

    const values =
      variants
        .map((variant) => {
          let attrs =
            variant.attributes;

          if (
            attrs &&
            typeof attrs === 'object' &&
            attrs.toObject
          ) {
            attrs =
              attrs.toObject();
          }

          if (
            attrs &&
            typeof attrs === 'object' &&
            !Array.isArray(attrs)
          ) {
            return (
              attrs[attributeKey] ||
              null
            );
          }

          return null;
        })
        .filter(
          (value) =>
            value !== null
        );

    return [
      ...new Set(values),
    ];
  };

  const getAllAttributeKeys = (
    variants
  ) => {
    if (
      !variants ||
      variants.length === 0
    ) {
      return [];
    }

    const firstVariant =
      variants[0];

    if (
      !firstVariant?.attributes
    ) {
      return [];
    }

    let attrs =
      firstVariant.attributes;

    if (
      attrs &&
      typeof attrs === 'object' &&
      attrs.toObject
    ) {
      attrs =
        attrs.toObject();
    }

    if (
      attrs &&
      typeof attrs === 'object' &&
      !Array.isArray(attrs)
    ) {
      return Object.keys(attrs);
    }

    return [];
  };

  const findVariantByAttributes = (
    variants,
    selectedAttrs
  ) => {
    return variants.find(
      (variant) => {
        let attrs =
          variant.attributes;

        if (
          attrs &&
          typeof attrs === 'object' &&
          attrs.toObject
        ) {
          attrs =
            attrs.toObject();
        }

        if (
          attrs &&
          typeof attrs === 'object' &&
          !Array.isArray(attrs)
        ) {
          return Object.keys(
            selectedAttrs
          ).every(
            (key) =>
              attrs[key] ===
              selectedAttrs[key]
          );
        }

        return false;
      }
    );
  };

  const handleAttributeSelect = (
    key,
    value
  ) => {
    const newSelected = {
      ...selectedAttributes,
      [key]: value,
    };

    setSelectedAttributes(
      newSelected
    );

    const matchingVariant =
      findVariantByAttributes(
        product.variants,
        newSelected
      );

    if (matchingVariant) {
      setSelectedVariant(
        matchingVariant
      );

      setQuantity(1);
    }
  };

  // -----------------------------------------------------
  // IMAGES
  // -----------------------------------------------------

  const getAllImages = () => {
    const images = [];

    if (product?.thumbnail) {
      images.push(
        product.thumbnail
      );
    }

    if (
      product?.gallery &&
      product.gallery.length > 0
    ) {
      images.push(
        ...product.gallery
      );
    }

    return images;
  };

  const nextImage = () => {
    const images =
      getAllImages();

    if (images.length <= 1)
      return;

    setImageDirection(1);

    setSelectedImage(
      (prev) =>
        (prev + 1) %
        images.length
    );
  };

  const prevImage = () => {
    const images =
      getAllImages();

    if (images.length <= 1)
      return;

    setImageDirection(-1);

    setSelectedImage(
      (prev) =>
        (prev - 1 +
          images.length) %
        images.length
    );
  };

  const handleMouseMove = (e) => {
    if (!imageRef.current)
      return;

    const rect =
      imageRef.current.getBoundingClientRect();

    const x =
      ((e.clientX - rect.left) /
        rect.width) *
      100;

    const y =
      ((e.clientY - rect.top) /
        rect.height) *
      100;

    setZoomPosition({
      x,
      y,
    });
  };

  const handleMouseEnter = () =>
    setIsZoomed(true);

  const handleMouseLeave = () =>
    setIsZoomed(false);

  // -----------------------------------------------------
  // ADD TO CART
  // -----------------------------------------------------

  const handleAddToCart = async () => {
    if (status === 'unauthenticated') {
      alert(
        'Please login to add items to cart'
      );
      return;
    }

    if (
      product.productType ===
      'variant' &&
      !selectedVariant
    ) {
      alert(
        'Please select a variant'
      );
      return;
    }

    setAddingToCart(true);

    try {
      const productId =
        product._id || product.id;

      let variant = {};

      if (
        product.productType ===
        'variant'
      ) {
        variant =
          selectedVariant?.attributes ||
          {};
      }

      const success =
        await addToCart(
          productId,
          variant,
          quantity
        );

      if (success) {
        setCartPopupItem({
          name: product.name,
          thumbnail:
            product.thumbnail,
          quantity,
          price: currentPrice,
          variant,
        });

        setShowCartPopup(true);

        setTimeout(() => {
          setShowCartPopup(false);
        }, 4000);
      }
    } catch (error) {
      console.error(
        'Add to cart error:',
        error
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // -----------------------------------------------------
  // ANIMATION
  // -----------------------------------------------------

  const imageVariants = {
    enter: (direction) => ({
      x:
        direction > 0
          ? 60
          : -60,
      opacity: 0,
    }),

    center: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.35,
        ease: 'easeOut',
      },
    },

    exit: (direction) => ({
      x:
        direction < 0
          ? 60
          : -60,
      opacity: 0,
      transition: {
        duration: 0.25,
      },
    }),
  };

  const popupVariants = {
    hidden: {
      opacity: 0,
      y: 30,
      scale: 0.96,
    },

    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 25,
      },
    },

    exit: {
      opacity: 0,
      y: 20,
      scale: 0.96,
      transition: {
        duration: 0.2,
      },
    },
  };

  // -----------------------------------------------------
  // LOADING
  // -----------------------------------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fafafd]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">

          <div className="animate-pulse">

            <div className="w-24 h-3 bg-gray-200 rounded mb-7" />

            <div className="grid lg:grid-cols-2 gap-10">

              <div className="aspect-square bg-gray-200 rounded-3xl" />

              <div className="space-y-5 pt-5">

                <div className="w-24 h-3 bg-gray-200 rounded" />

                <div className="w-3/4 h-10 bg-gray-200 rounded" />

                <div className="w-40 h-8 bg-gray-200 rounded" />

                <div className="w-full h-20 bg-gray-200 rounded-2xl" />

                <div className="w-full h-14 bg-gray-200 rounded-xl" />

                <div className="w-full h-14 bg-gray-200 rounded-xl" />

              </div>

            </div>

          </div>

        </div>
      </main>
    );
  }

  // -----------------------------------------------------
  // ERROR
  // -----------------------------------------------------

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#fafafd]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">

          <div className="max-w-md mx-auto text-center bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">

            <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center">
              <Package className="w-7 h-7 text-gray-300" />
            </div>

            <h2 className="mt-5 text-xl font-semibold text-gray-900">
              Product unavailable
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {error ||
                'This product could not be found.'}
            </p>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d8] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Shop
            </Link>

          </div>

        </div>
      </main>
    );
  }

  // -----------------------------------------------------
  // PRODUCT DATA
  // -----------------------------------------------------

  const productId =
    product._id || product.id;

  const isInWishlist =
    wishlist.includes(productId);

  const images =
    getAllImages();

  const isVariantProduct =
    product.productType ===
    'variant';

  let currentPrice = 0;
  let currentStock = 0;

  if (isVariantProduct) {
    if (selectedVariant) {
      currentPrice =
        selectedVariant.price ||
        0;

      currentStock =
        selectedVariant.stock ||
        0;
    } else {
      currentPrice =
        product.minPrice || 0;

      currentStock = 0;
    }
  } else {
    currentPrice =
      product.price || 0;

    currentStock =
      product.stock || 0;
  }

  const discountedPrice =
    product.discount > 0
      ? currentPrice -
      (currentPrice *
        product.discount) /
      100
      : currentPrice;

  const attributeKeys =
    getAllAttributeKeys(
      product.variants || []
    );

  // -----------------------------------------------------
  // MAIN UI
  // -----------------------------------------------------

  return (
    <main className="min-h-screen bg-[#fafafd]">

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">

        {/* ------------------------------------------------ */}
        {/* BACK */}
        {/* ------------------------------------------------ */}

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-500 hover:text-[#4F39F6] transition-colors mb-7 group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Shop
        </Link>

        {/* ------------------------------------------------ */}
        {/* MAIN PRODUCT */}
        {/* ------------------------------------------------ */}

        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-14">

          {/* ================================================= */}
          {/* LEFT — IMAGES */}
          {/* ================================================= */}

          <div>

            <div className="relative bg-white border border-gray-100 rounded-[2rem] overflow-hidden">

              <div
                ref={imageRef}
                onMouseMove={
                  handleMouseMove
                }
                onMouseEnter={
                  handleMouseEnter
                }
                onMouseLeave={
                  handleMouseLeave
                }
                className="relative aspect-square sm:aspect-[5/4] lg:aspect-square overflow-hidden"
              >

                <AnimatePresence
                  custom={
                    imageDirection
                  }
                  mode="wait"
                >
                  <motion.img
                    key={
                      selectedImage
                    }
                    custom={
                      imageDirection
                    }
                    variants={
                      imageVariants
                    }
                    initial="enter"
                    animate="center"
                    exit="exit"
                    src={
                      images[
                      selectedImage
                      ] ||
                      images[0]
                    }
                    alt={
                      product.name
                    }
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                {/* ZOOM */}

                {isZoomed &&
                  images.length >
                  0 && (
                    <div
                      className="absolute inset-0 pointer-events-none hidden lg:block"
                      style={{
                        background: `url(${images[selectedImage]}) no-repeat`,
                        backgroundSize:
                          '200% 200%',
                        backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                      }}
                    />
                  )}

              </div>

              {/* DISCOUNT */}

              {product.discount >
                0 && (
                  <div className="absolute top-5 left-5 px-3 py-1.5 rounded-full bg-[#4F39F6] text-white text-[10px] font-bold uppercase tracking-wider">
                    -{product.discount}% OFF
                  </div>
                )}

              {/* IMAGE COUNT */}

              {images.length >
                1 && (
                  <div className="absolute bottom-5 right-5 px-3 py-1.5 rounded-full bg-gray-950/75 backdrop-blur-md text-white text-[10px] font-medium">
                    {selectedImage +
                      1}{' '}
                    / {images.length}
                  </div>
                )}

              {/* ARROWS */}

              {images.length >
                1 && (
                  <>
                    <button
                      type="button"
                      onClick={
                        prevImage
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 flex items-center justify-center text-gray-700 shadow-sm hover:bg-[#4F39F6] hover:text-white hover:border-[#4F39F6] transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={
                        nextImage
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 flex items-center justify-center text-gray-700 shadow-sm hover:bg-[#4F39F6] hover:text-white hover:border-[#4F39F6] transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

            </div>

            {/* THUMBNAILS */}

            {images.length >
              1 && (
                <div className="flex gap-3 mt-4 overflow-x-auto pb-1">

                  {images.map(
                    (
                      image,
                      index
                    ) => (
                      <button
                        key={
                          index
                        }
                        type="button"
                        onClick={() =>
                          setSelectedImage(
                            index
                          )
                        }
                        className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all ${selectedImage ===
                            index
                            ? 'border-[#4F39F6] ring-2 ring-[#4F39F6]/10'
                            : 'border-gray-100 opacity-60 hover:opacity-100'
                          }`}
                      >
                        <img
                          src={
                            image
                          }
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )
                  )}

                </div>
              )}

          </div>

          {/* ================================================= */}
          {/* RIGHT — PRODUCT INFO */}
          {/* ================================================= */}

          <div className="lg:pt-2">

            {/* CATEGORY */}

            <div className="flex items-center gap-2 mb-3">

              <span className="w-6 h-px bg-[#4F39F6]" />

              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4F39F6]">
                {product.category}
              </span>

            </div>

            {/* TITLE */}

            <h1 className="text-3xl sm:text-4xl lg:text-[44px] leading-[1.08] font-semibold tracking-tight text-gray-950">
              {product.name}
            </h1>

            {/* PRODUCT TYPE */}

            <div className="flex flex-wrap items-center gap-2 mt-4">

              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold uppercase tracking-wider">
                {isVariantProduct
                  ? 'Variant Product'
                  : 'Simple Product'}
              </span>

              {currentStock >
                0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-600 text-[10px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    In Stock
                  </span>
                )}

            </div>

            {/* PRICE */}

            <div className="mt-6 pb-6 border-b border-gray-100">

              <div className="flex flex-wrap items-baseline gap-3">

                <span className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-950">
                  $
                  {discountedPrice.toFixed(
                    2
                  )}
                </span>

                {product.discount >
                  0 && (
                    <>
                      <span className="text-lg text-gray-400 line-through">
                        $
                        {currentPrice.toFixed(
                          2
                        )}
                      </span>

                      <span className="text-xs font-bold text-[#4F39F6]">
                        Save{' '}
                        {product.discount}%
                      </span>
                    </>
                  )}

              </div>

            </div>

            {/* ================================================= */}
            {/* VARIANTS */}
            {/* ================================================= */}

            {isVariantProduct &&
              product.variants &&
              product.variants.length >
              1 && (
                <div className="py-6 border-b border-gray-100">

                  {attributeKeys.map(
                    (key) => {
                      const uniqueValues =
                        getUniqueAttributeValues(
                          product.variants,
                          key
                        );

                      const currentValue =
                        selectedAttributes[
                        key
                        ] ||
                        uniqueValues[0] ||
                        '';

                      const isColor =
                        key
                          .toLowerCase() ===
                        'color';

                      return (
                        <div
                          key={key}
                          className="mb-6 last:mb-0"
                        >

                          <div className="flex items-center justify-between mb-3">

                            <h4 className="text-sm font-semibold text-gray-900 capitalize">
                              {key}
                            </h4>

                            <span className="text-xs text-gray-400">
                              {
                                currentValue
                              }
                            </span>

                          </div>

                          <div className="flex flex-wrap gap-2.5">

                            {uniqueValues.map(
                              (
                                value
                              ) => {
                                const isSelected =
                                  currentValue ===
                                  value;

                                return (
                                  <button
                                    key={
                                      value
                                    }
                                    type="button"
                                    onClick={() =>
                                      handleAttributeSelect(
                                        key,
                                        value
                                      )
                                    }
                                    className={`transition-all ${isColor
                                        ? 'w-10 h-10 rounded-full p-1 border-2'
                                        : 'px-4 py-2.5 rounded-xl border text-sm font-medium'
                                      } ${isSelected
                                        ? 'border-[#4F39F6] ring-2 ring-[#4F39F6]/10'
                                        : 'border-gray-200 hover:border-gray-400'
                                      }`}
                                  >
                                    {isColor ? (
                                      <span
                                        className="block w-full h-full rounded-full"
                                        style={{
                                          backgroundColor:
                                            value,
                                        }}
                                      />
                                    ) : (
                                      value
                                    )}
                                  </button>
                                );
                              }
                            )}

                          </div>

                        </div>
                      );
                    }
                  )}

                  {/* SELECTED VARIANT */}

                  {selectedVariant &&
                    attributeKeys.length >
                    0 && (
                      <div className="mt-5 p-4 rounded-2xl bg-gray-50 border border-gray-100">

                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                          Selected
                        </p>

                        <div className="flex flex-wrap gap-x-5 gap-y-2">

                          {attributeKeys.map(
                            (key) => {
                              const value =
                                selectedAttributes[
                                key
                                ] ||
                                'N/A';

                              return (
                                <div
                                  key={
                                    key
                                  }
                                  className="text-sm text-gray-600"
                                >
                                  <span className="font-semibold text-gray-900 capitalize">
                                    {key}:
                                  </span>{' '}
                                  {value}
                                </div>
                              );
                            }
                          )}

                        </div>

                      </div>
                    )}

                </div>
              )}

            {/* ================================================= */}
            {/* STOCK */}
            {/* ================================================= */}

            <div className="py-5">

              {currentStock >
                0 ? (
                <div className="flex items-center justify-between">

                  <div className="flex items-center gap-2">

                    <span className="w-2 h-2 rounded-full bg-green-500" />

                    <span className="text-sm font-medium text-green-600">
                      In stock
                    </span>

                  </div>

                  <span className="text-xs text-gray-400">
                    {currentStock}{' '}
                    available
                  </span>

                </div>
              ) : (
                <div className="flex items-center gap-2">

                  <span className="w-2 h-2 rounded-full bg-red-500" />

                  <span className="text-sm font-medium text-red-500">
                    Currently out of stock
                  </span>

                </div>
              )}

            </div>

            {/* ================================================= */}
            {/* QUANTITY + ACTIONS */}
            {/* ================================================= */}

            {currentStock >
              0 && (
                <div className="space-y-3">

                  <div className="flex items-center justify-between">

                    <span className="text-sm font-semibold text-gray-900">
                      Quantity
                    </span>

                    <div className="flex items-center rounded-xl border border-gray-200 bg-white">

                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            Math.max(
                              1,
                              quantity -
                              1
                            )
                          )
                        }
                        className="w-11 h-11 flex items-center justify-center text-gray-500 hover:text-[#4F39F6] transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="w-10 text-center text-sm font-semibold text-gray-900">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(
                            Math.min(
                              currentStock,
                              quantity +
                              1
                            )
                          )
                        }
                        className="w-11 h-11 flex items-center justify-center text-gray-500 hover:text-[#4F39F6] transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                    </div>

                  </div>

                  <div className="flex gap-3">

                    {/* CART */}

                    <button
                      type="button"
                      onClick={
                        handleAddToCart
                      }
                      disabled={
                        addingToCart
                      }
                      className="flex-1 h-13 min-h-[52px] rounded-xl bg-[#4F39F6] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#4330d8] disabled:opacity-60 transition-colors shadow-lg shadow-[#4F39F6]/15"
                    >
                      {addingToCart ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          Add to Cart
                        </>
                      )}
                    </button>

                    {/* WISHLIST */}

                    <button
                      type="button"
                      onClick={
                        toggleWishlist
                      }
                      aria-label={
                        isInWishlist
                          ? 'Remove from wishlist'
                          : 'Add to wishlist'
                      }
                      className={`w-[52px] min-w-[52px] h-[52px] rounded-xl border flex items-center justify-center transition-all ${isInWishlist
                          ? 'border-[#4F39F6] bg-[#4F39F6]/5 text-[#4F39F6]'
                          : 'border-gray-200 bg-white text-gray-500 hover:border-[#4F39F6] hover:text-[#4F39F6]'
                        }`}
                    >
                      <Heart
                        className="w-5 h-5"
                        fill={
                          isInWishlist
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                    </button>

                  </div>

                </div>
              )}

            {/* OUT OF STOCK BUTTON */}

            {currentStock ===
              0 && (
                <button
                  type="button"
                  disabled
                  className="w-full h-[52px] rounded-xl bg-gray-200 text-gray-400 text-sm font-semibold cursor-not-allowed"
                >
                  Out of Stock
                </button>
              )}

            {/* ================================================= */}
            {/* PRODUCT BENEFITS */}
            {/* ================================================= */}

            <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6">

              <div className="p-3 rounded-xl bg-white border border-gray-100 text-center">

                <Truck className="w-4 h-4 mx-auto text-[#4F39F6]" />

                <p className="mt-2 text-[9px] sm:text-[10px] font-semibold text-gray-700">
                  Fast Delivery
                </p>

              </div>

              <div className="p-3 rounded-xl bg-white border border-gray-100 text-center">

                <ShieldCheck className="w-4 h-4 mx-auto text-[#4F39F6]" />

                <p className="mt-2 text-[9px] sm:text-[10px] font-semibold text-gray-700">
                  Secure Payment
                </p>

              </div>

              <div className="p-3 rounded-xl bg-white border border-gray-100 text-center">

                <RotateCcw className="w-4 h-4 mx-auto text-[#4F39F6]" />

                <p className="mt-2 text-[9px] sm:text-[10px] font-semibold text-gray-700">
                  Easy Returns
                </p>

              </div>

            </div>

            {/* ================================================= */}
            {/* DESCRIPTION — AFTER CART */}
            {/* ================================================= */}

            <div className="mt-8 pt-7 border-t border-gray-100">

              <div className="flex items-center gap-2 mb-4">

                <span className="w-6 h-px bg-[#4F39F6]" />

                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4F39F6]">
                  Product Details
                </h2>

              </div>

              <p className="text-sm sm:text-[15px] text-gray-500 leading-7 whitespace-pre-line">
                {product.description ||
                  'No description available for this product.'}
              </p>

            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* RELATED PRODUCTS */}
        {/* ================================================= */}

        {relatedProducts.length >
          0 && (
            <section className="mt-24">

              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">

                <div>

                  <div className="flex items-center gap-2.5 mb-3">

                    <span className="w-7 h-px bg-[#4F39F6]" />

                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4F39F6]">
                      You may also like
                    </span>

                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light tracking-tight text-gray-950">
                    Related{" "}
                    <span className="font-semibold">
                      products.
                    </span>
                  </h2>

                </div>

                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#4F39F6] hover:gap-3 transition-all"
                >
                  View all
                  <ArrowRight className="w-4 h-4" />
                </Link>

              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">

                {relatedProducts.map(
                  (item) => {
                    const itemId =
                      item._id ||
                      item.id;

                    const itemPrice =
                      item.minPrice ??
                      item.price ??
                      0;

                    return (
                      <Link
                        key={itemId}
                        href={`/product/${itemId}`}
                        className="group"
                      >

                        <div className="relative aspect-square bg-white border border-gray-100 rounded-2xl sm:rounded-3xl overflow-hidden">

                          {item.thumbnail ? (
                            <img
                              src={
                                item.thumbnail
                              }
                              alt={
                                item.name
                              }
                              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-10 h-10 text-gray-200" />
                            </div>
                          )}

                        </div>

                        <div className="pt-4 px-0.5">

                          <p className="text-[9px] font-semibold uppercase tracking-wider text-[#4F39F6]">
                            {item.category}
                          </p>

                          <h3 className="mt-1 text-sm font-semibold text-gray-900 truncate group-hover:text-[#4F39F6] transition-colors">
                            {item.name}
                          </h3>

                          <p className="mt-1.5 text-base font-bold text-gray-950">
                            $
                            {Number(
                              itemPrice
                            ).toFixed(
                              2
                            )}
                          </p>

                        </div>

                      </Link>
                    );
                  }
                )}

              </div>

            </section>
          )}

      </div>

      {/* ================================================= */}
      {/* CART POPUP */}
      {/* ================================================= */}

      <AnimatePresence>
        {showCartPopup &&
          cartPopupItem && (
            <motion.div
              variants={
                popupVariants
              }
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed bottom-5 left-5 right-5 sm:left-auto sm:right-6 z-50 sm:w-[390px] bg-white rounded-2xl border border-gray-100 shadow-2xl p-5"
            >

              <div className="flex items-start gap-4">

                <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">

                  <img
                    src={
                      cartPopupItem.thumbnail ||
                      '/placeholder.jpg'
                    }
                    alt={
                      cartPopupItem.name
                    }
                    className="w-full h-full object-cover"
                  />

                </div>

                <div className="flex-1 min-w-0">

                  <div className="flex items-center gap-2">

                    <CheckCircle className="w-5 h-5 text-green-500" />

                    <span className="text-sm font-semibold text-green-600">
                      Added to Cart
                    </span>

                  </div>

                  <p className="mt-1 text-sm font-semibold text-gray-900 truncate">
                    {
                      cartPopupItem.name
                    }
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Qty:{' '}
                    {
                      cartPopupItem.quantity
                    }{' '}
                    × $
                    {Number(
                      cartPopupItem.price ||
                      0
                    ).toFixed(
                      2
                    )}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowCartPopup(
                      false
                    )
                  }
                  className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-100">

                <Link
                  href="/cart"
                  className="h-10 rounded-xl bg-[#4F39F6] text-white flex items-center justify-center text-xs font-semibold hover:bg-[#4330d8] transition-colors"
                >
                  View Cart
                </Link>

                <Link
                  href="/shop"
                  className="h-10 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-semibold hover:bg-gray-200 transition-colors"
                >
                  Continue Shopping
                </Link>

              </div>

            </motion.div>
          )}
      </AnimatePresence>

    </main>
  );
}