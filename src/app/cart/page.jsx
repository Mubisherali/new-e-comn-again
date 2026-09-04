'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Heart, X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { cart, loading, itemCount, totalPrice, updateQuantity, removeFromCart, fetchCart } = useCart();
  const [updating, setUpdating] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [selectedItems, setSelectedItems] = useState({});
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchCart();
    }
  }, [session]);

  useEffect(() => {
    if (cart?.items && cart.items.length > 0) {
      const initialSelected = {};
      cart.items.forEach((item) => {
        const key = getItemKey(item);
        initialSelected[key] = true;
      });
      setSelectedItems(initialSelected);
    }
  }, [cart?.items?.length]);

  const getItemKey = (item) => {
    const productId = item.product?._id || item.product?.id || item.product;
    const variantString = JSON.stringify(item.variant || {});
    return `${productId}-${variantString}`;
  };

  const handleToggleSelect = (item) => {
    const key = getItemKey(item);
    setSelectedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSelectAll = () => {
    if (!cart?.items?.length) return;
    
    const allSelected = cart.items.every((item) => {
      const key = getItemKey(item);
      return selectedItems[key] === true;
    });

    const newSelected = {};
    cart.items.forEach((item) => {
      const key = getItemKey(item);
      newSelected[key] = !allSelected;
    });
    setSelectedItems(newSelected);
  };

  const handleUpdateQuantity = async (productId, variant, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdating(productId);
    await updateQuantity(productId, variant, newQuantity);
    setUpdating(null);
  };

  const handleRemoveItem = async (productId, variant) => {
    if (!confirm('Remove this item from cart?')) return;
    setRemoving(productId);
    const success = await removeFromCart(productId, variant);
    setRemoving(null);
    
    if (success) {
      const key = getItemKey({ product: { _id: productId, id: productId }, variant });
      setSelectedItems(prev => {
        const newState = { ...prev };
        delete newState[key];
        return newState;
      });
    }
  };

  const getSelectedTotals = () => {
    let selectedCount = 0;
    let selectedPrice = 0;

    cart?.items?.forEach((item) => {
      const key = getItemKey(item);
      if (selectedItems[key]) {
        selectedCount += item.quantity;
        selectedPrice += item.price * item.quantity;
      }
    });

    return { selectedCount, selectedPrice };
  };

  const { selectedCount, selectedPrice } = getSelectedTotals();
  const allSelected = cart?.items?.length > 0 && cart?.items?.every((item) => {
    const key = getItemKey(item);
    return selectedItems[key] === true;
  });
  const hasSelectedItems = selectedCount > 0;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: 'spring', stiffness: 300, damping: 25 },
    },
    exit: {
      opacity: 0,
      x: 30,
      transition: { duration: 0.3 },
    },
  };

  if (status === 'loading' || loading) {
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

  if (!cart || cart.items?.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100"
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, -5, 5, -5, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-4"
          >
            🛒
          </motion.div>
          <h2 className="text-2xl font-light text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-400 text-sm mb-6">Looks like you haven't added anything to your cart yet</p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Start Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
      {/* Header with Animation */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900">
            <span className="font-semibold">Shopping</span> Cart
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {itemCount} item{itemCount !== 1 ? 's' : ''} in your cart
            {hasSelectedItems && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="ml-2 text-indigo-600 inline-block"
              >
                ({selectedCount} selected for checkout)
              </motion.span>
            )}
          </p>
        </div>
        <motion.div whileHover={{ x: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
          <Link
            href="/shop"
            className="text-sm text-gray-400 hover:text-indigo-600 transition-colors flex items-center gap-1 group"
          >
            <ChevronLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
        </motion.div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          {/* Select All */}
          {cart.items.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl mb-4"
            >
              <label className="flex items-center gap-2.5 cursor-pointer text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                {allSelected ? 'Deselect All' : 'Select All'}
              </label>
              <span className="text-xs text-gray-400 ml-auto">
                {cart.items.length} items
              </span>
            </motion.div>
          )}

          {/* Items with Animation */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            <AnimatePresence mode="wait">
              {cart.items.map((item) => {
                const product = item.product;
                const productId = product?._id || product?.id || item.product;
                const variantDisplay = Object.values(item.variant || {}).join(' / ');
                const isUpdating = updating === productId;
                const isRemoving = removing === productId;
                const key = getItemKey(item);
                const isSelected = selectedItems[key] || false;

                return (
                  <motion.div
                    key={key}
                    variants={itemVariants}
                    exit="exit"
                    layout
                    className={`group relative bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                      isSelected 
                        ? 'border-indigo-200 shadow-sm shadow-indigo-100/50' 
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-4 p-4 sm:p-5">
                      {/* Checkbox with animation */}
                      <motion.label 
                        className="flex-shrink-0 pt-1 cursor-pointer"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(item)}
                          className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </motion.label>

                      {/* Product Image with hover zoom */}
                      <motion.div whileHover={{ scale: 1.05 }} className="flex-shrink-0">
                        <Link href={`/product/${productId}`}>
                          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-50 overflow-hidden border border-gray-100">
                            <img
                              src={product?.thumbnail || item.productSnapshot?.thumbnail || '/placeholder.jpg'}
                              alt={product?.name || item.productSnapshot?.name}
                              className="w-full h-full object-cover transition-transform duration-300"
                            />
                          </div>
                        </Link>
                      </motion.div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/product/${productId}`}
                          className="text-sm sm:text-base font-semibold text-gray-800 hover:text-indigo-600 transition-colors line-clamp-1"
                        >
                          {product?.name || item.productSnapshot?.name}
                        </Link>
                        
                        {variantDisplay && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {variantDisplay}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 mt-2">
                          <span className="text-base font-bold text-indigo-600">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                          <span className="text-xs text-gray-400">
                            ${item.price.toFixed(2)} each
                          </span>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1 mt-3">
                          <motion.button
                            whileTap={{ scale: 0.8 }}
                            onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity - 1)}
                            disabled={isUpdating || item.quantity <= 1}
                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </motion.button>
                          <motion.span 
                            key={item.quantity}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-10 text-center text-sm font-medium text-gray-700"
                          >
                            {isUpdating ? '...' : item.quantity}
                          </motion.span>
                          <motion.button
                            whileTap={{ scale: 0.8 }}
                            onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity + 1)}
                            disabled={isUpdating}
                            className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Remove Button with animation */}
                      <motion.button
                        whileHover={{ scale: 1.1, color: '#ef4444' }}
                        whileTap={{ scale: 0.8 }}
                        onClick={() => handleRemoveItem(productId, item.variant)}
                        disabled={isRemoving}
                        className="flex-shrink-0 p-2 text-gray-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-xl"
                      >
                        {isRemoving ? (
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </motion.button>
                    </div>

                    {/* Unselected Overlay */}
                    {!isSelected && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-gray-50/60 pointer-events-none"
                      />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Order Summary with Animation */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-5 pb-4 border-b border-gray-100">
              Order Summary
            </h3>

            {!hasSelectedItems ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="text-4xl mb-3">📦</div>
                <p className="text-sm text-gray-500">No items selected</p>
                <p className="text-xs text-gray-400 mt-1">Select items to proceed to checkout</p>
              </motion.div>
            ) : (
              <>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Selected Items</span>
                    <span className="font-medium">{selectedCount}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium">${selectedPrice.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                    <span>Shipping</span>
                    <span className="text-green-600 font-medium">Free</span>
                  </div>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, type: 'spring', stiffness: 300 }}
                  className="flex items-center justify-between pt-4 border-t border-gray-100 mb-6"
                >
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-indigo-600">
                    ${selectedPrice.toFixed(2)}
                  </span>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Link
                    href={`/checkout?items=${encodeURIComponent(JSON.stringify(
                      cart.items
                        .filter(item => selectedItems[getItemKey(item)])
                        .map(item => ({
                          productId: item.product?._id || item.product?.id || item.product,
                          variant: item.variant,
                          quantity: item.quantity,
                          price: item.price,
                          productSnapshot: {
                            name: item.product?.name || item.productSnapshot?.name || 'Product',
                            thumbnail: item.product?.thumbnail || item.productSnapshot?.thumbnail || '',
                            category: item.product?.category || item.productSnapshot?.category || '',
                          }
                        }))
                    ))}`}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-colors shadow-sm shadow-indigo-200"
                  >
                    Proceed to Checkout
                    <motion.span
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  </Link>
                </motion.div>

                <motion.div whileHover={{ x: 5 }}>
                  <Link
                    href="/shop"
                    className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors mt-3"
                  >
                    Continue Shopping →
                  </Link>
                </motion.div>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}