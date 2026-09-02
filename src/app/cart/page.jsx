'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Heart, X } from 'lucide-react';

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { cart, loading, itemCount, totalPrice, updateQuantity, removeFromCart, fetchCart } = useCart();
  const [updating, setUpdating] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [selectedItems, setSelectedItems] = useState({});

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

  // ✅ Initialize selected items when cart changes - ONLY ONCE
  useEffect(() => {
    if (cart?.items && cart.items.length > 0) {
      const initialSelected = {};
      cart.items.forEach((item) => {
        const key = getItemKey(item);
        // ✅ Default: select all items
        initialSelected[key] = true;
      });
      setSelectedItems(initialSelected);
    }
  }, [cart?.items?.length]); // ✅ Only run when cart items count changes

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
      // ✅ Remove from selected items after successful removal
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

  if (status === 'loading' || loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">Loading cart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-light text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-400 text-sm mb-6">Looks like you haven't added anything to your cart yet</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            Start Shopping
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-gray-900">
            <span className="font-semibold">Shopping</span> Cart
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {itemCount} item{itemCount !== 1 ? 's' : ''} in your cart
            {hasSelectedItems && (
              <span className="ml-2 text-indigo-600">
                ({selectedCount} selected for checkout)
              </span>
            )}
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm text-gray-400 hover:text-indigo-600 transition-colors flex items-center gap-1 group"
        >
          Continue Shopping
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          {/* Select All */}
          {cart.items.length > 1 && (
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 rounded-xl mb-4">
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
            </div>
          )}

          {/* Items */}
          <div className="space-y-3">
            {cart.items.map((item) => {
              const product = item.product;
              const productId = product?._id || product?.id || item.product;
              const variantDisplay = Object.values(item.variant || {}).join(' / ');
              const isUpdating = updating === productId;
              const isRemoving = removing === productId;
              const key = getItemKey(item);
              const isSelected = selectedItems[key] || false;

              return (
                <div
                  key={key}
                  className={`group relative bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isSelected 
                      ? 'border-indigo-200 shadow-sm shadow-indigo-100/50' 
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-4 p-4 sm:p-5">
                    {/* Checkbox */}
                    <label className="flex-shrink-0 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(item)}
                        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </label>

                    {/* Product Image */}
                    <Link href={`/product/${productId}`} className="flex-shrink-0">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-50 overflow-hidden border border-gray-100">
                        <img
                          src={product?.thumbnail || item.productSnapshot?.thumbnail || '/placeholder.jpg'}
                          alt={product?.name || item.productSnapshot?.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </Link>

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
                        <button
                          onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity - 1)}
                          disabled={isUpdating || item.quantity <= 1}
                          className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center text-sm font-medium text-gray-700">
                          {isUpdating ? '...' : item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity + 1)}
                          disabled={isUpdating}
                          className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemoveItem(productId, item.variant)}
                      disabled={isRemoving}
                      className="flex-shrink-0 p-2 text-gray-400 hover:text-red-500 transition-colors hover:bg-red-50 rounded-xl"
                    >
                      {isRemoving ? (
                        <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Unselected Overlay */}
                  {!isSelected && (
                    <div className="absolute inset-0 bg-gray-50/60 pointer-events-none" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-5 pb-4 border-b border-gray-100">
              Order Summary
            </h3>

            {!hasSelectedItems ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📦</div>
                <p className="text-sm text-gray-500">No items selected</p>
                <p className="text-xs text-gray-400 mt-1">Select items to proceed to checkout</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Selected Items</span>
                  <span className="font-medium">{selectedCount}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>Subtotal</span>
                  <span className="font-medium">${selectedPrice.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                  <span>Shipping</span>
                  <span className="text-green-600 font-medium">Free</span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mb-6">
                  <span className="text-lg font-semibold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-indigo-600">
                    ${selectedPrice.toFixed(2)}
                  </span>
                </div>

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
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/shop"
                  className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors mt-3"
                >
                  Continue Shopping →
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}