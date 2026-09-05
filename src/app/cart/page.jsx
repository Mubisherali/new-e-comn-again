'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ChevronLeft,
  Check,
} from 'lucide-react';

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const {
    cart,
    loading,
    itemCount,
    updateQuantity,
    removeFromCart,
    fetchCart,
  } = useCart();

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [session]);
  useEffect(() => {
    if (cart?.items?.length) {
      const initialSelected = {};

      cart.items.forEach((item) => {
        initialSelected[getItemKey(item)] = true;
      });

      setSelectedItems(initialSelected);
    }
  }, [cart?.items?.length]);

  const getItemKey = (item) => {
    const productId =
      item.product?._id ||
      item.product?.id ||
      item.product;

    const variantString = JSON.stringify(item.variant || {});

    return `${productId}-${variantString}`;
  };

  const handleToggleSelect = (item) => {
    const key = getItemKey(item);

    setSelectedItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectAll = () => {
    if (!cart?.items?.length) return;

    const allSelected = cart.items.every(
      (item) => selectedItems[getItemKey(item)]
    );

    const newSelected = {};

    cart.items.forEach((item) => {
      newSelected[getItemKey(item)] = !allSelected;
    });

    setSelectedItems(newSelected);
  };

  const handleUpdateQuantity = async (
    productId,
    variant,
    newQuantity
  ) => {
    if (newQuantity < 1) return;

    setUpdating(productId);

    await updateQuantity(
      productId,
      variant,
      newQuantity
    );

    setUpdating(null);
  };

  const handleRemoveItem = async (productId, variant) => {
    if (!confirm('Remove this item from cart?')) return;

    setRemoving(productId);

    const success = await removeFromCart(
      productId,
      variant
    );

    setRemoving(null);

    if (success) {
      const key = getItemKey({
        product: {
          _id: productId,
          id: productId,
        },
        variant,
      });

      setSelectedItems((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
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

    return {
      selectedCount,
      selectedPrice,
    };
  };

  const { selectedCount, selectedPrice } =
    getSelectedTotals();

  const allSelected =
    cart?.items?.length > 0 &&
    cart.items.every(
      (item) => selectedItems[getItemKey(item)] === true
    );

  const hasSelectedItems = selectedCount > 0;

  const checkoutItems =
    cart?.items
      ?.filter((item) => selectedItems[getItemKey(item)])
      .map((item) => ({
        productId:
          item.product?._id ||
          item.product?.id ||
          item.product,

        variant: item.variant,
        quantity: item.quantity,
        price: item.price,

        productSnapshot: {
          name:
            item.product?.name ||
            item.productSnapshot?.name ||
            'Product',

          thumbnail:
            item.product?.thumbnail ||
            item.productSnapshot?.thumbnail ||
            '',

          category:
            item.product?.category ||
            item.productSnapshot?.category ||
            '',
        },
      })) || [];

  const checkoutUrl = `/checkout?items=${encodeURIComponent(
    JSON.stringify(checkoutItems)
  )}`;

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] pt-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="w-9 h-9 border-2 border-[#4F39F6]/20 border-t-[#4F39F6] rounded-full animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <main className="min-h-screen bg-[#fafafa] pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="min-h-[65vh] flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-lg text-center bg-white border border-gray-100 rounded-3xl px-6 sm:px-10 py-14 sm:py-16"
            >
              <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-[#4F39F6]/8 flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-[#4F39F6]" />
              </div>

              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4F39F6] mb-3">
                Your NOVA Cart
              </p>

              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight">
                Your cart is empty
              </h1>

              <p className="text-sm text-gray-500 mt-3 max-w-sm mx-auto leading-6">
                Looks like you haven't added anything yet.
                Discover something you'll love.
              </p>

              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 mt-8 px-7 py-3.5 bg-[#4F39F6] text-white text-sm font-semibold rounded-xl hover:bg-[#4330d5] transition-colors"
              >
                Start Shopping
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#4F39F6] mb-2">
                NOVA
              </p>

              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">
                Shopping Cart
              </h1>

              <p className="text-sm text-gray-500 mt-2">
                {itemCount} item
                {itemCount !== 1 ? 's' : ''} in your cart
                {hasSelectedItems && (
                  <span className="text-[#4F39F6]">
                    {' '}
                    · {selectedCount} selected
                  </span>
                )}
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-[#4F39F6] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Continue Shopping
            </Link>

          </div>
        </motion.div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6 lg:gap-8">

          {/* ================= CART ================= */}
          <section>

            {/* Select All */}
            {cart.items.length > 1 && (
              <div className="flex items-center justify-between bg-white border border-gray-100 rounded-2xl px-4 sm:px-5 py-3.5 mb-4">

                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      allSelected
                        ? 'bg-[#4F39F6] border-[#4F39F6]'
                        : 'bg-white border-gray-300'
                    }`}
                  >
                    {allSelected && (
                      <Check className="w-3.5 h-3.5 text-white" />
                    )}

                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={handleSelectAll}
                      className="sr-only"
                    />
                  </span>

                  <span className="text-sm font-medium text-gray-700">
                    {allSelected
                      ? 'Deselect All'
                      : 'Select All'}
                  </span>
                </label>

                <span className="text-xs text-gray-400">
                  {cart.items.length} products
                </span>

              </div>
            )}

            {/* Items */}
            <div className="space-y-3">
              <AnimatePresence>
                {cart.items.map((item) => {
                  const product = item.product;

                  const productId =
                    product?._id ||
                    product?.id ||
                    item.product;

                  const key = getItemKey(item);

                  const isSelected =
                    selectedItems[key] || false;

                  const isUpdating =
                    updating === productId;

                  const isRemoving =
                    removing === productId;

                  const variantDisplay = Object.values(
                    item.variant || {}
                  ).join(' / ');

                  const image =
                    product?.thumbnail ||
                    item.productSnapshot?.thumbnail ||
                    '/placeholder.jpg';

                  const name =
                    product?.name ||
                    item.productSnapshot?.name ||
                    'Product';

                  return (
                    <motion.div
                      key={key}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        height: 0,
                        marginBottom: 0,
                      }}
                      transition={{ duration: 0.25 }}
                      className={`bg-white rounded-2xl border overflow-hidden transition-colors ${
                        isSelected
                          ? 'border-[#4F39F6]/25'
                          : 'border-gray-100'
                      }`}
                    >
                      <div className="p-4 sm:p-5">

                        <div className="flex gap-3 sm:gap-5">

                          {/* Checkbox */}
                          <label className="pt-1 cursor-pointer flex-shrink-0">
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                isSelected
                                  ? 'bg-[#4F39F6] border-[#4F39F6]'
                                  : 'bg-white border-gray-300'
                              }`}
                            >
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-white" />
                              )}

                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() =>
                                  handleToggleSelect(item)
                                }
                                className="sr-only"
                              />
                            </span>
                          </label>

                          {/* Image */}
                          <Link
                            href={`/product/${productId}`}
                            className="flex-shrink-0"
                          >
                            <div className="w-[76px] h-[76px] sm:w-24 sm:h-24 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden">
                              <img
                                src={image}
                                alt={name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </Link>

                          {/* Product Info */}
                          <div className="flex-1 min-w-0">

                            <div className="flex items-start justify-between gap-3">

                              <div className="min-w-0">
                                <Link
                                  href={`/product/${productId}`}
                                  className="block text-sm sm:text-base font-semibold text-gray-900 hover:text-[#4F39F6] transition-colors line-clamp-2"
                                >
                                  {name}
                                </Link>

                                {variantDisplay && (
                                  <p className="text-xs text-gray-400 mt-1">
                                    {variantDisplay}
                                  </p>
                                )}
                              </div>

                              {/* Remove */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveItem(
                                    productId,
                                    item.variant
                                  )
                                }
                                disabled={isRemoving}
                                className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                aria-label="Remove item"
                              >
                                {isRemoving ? (
                                  <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>

                            </div>

                            {/* Price */}
                            <div className="mt-2">
                              <span className="text-base font-bold text-[#4F39F6]">
                                $
                                {(
                                  item.price *
                                  item.quantity
                                ).toFixed(2)}
                              </span>

                              <span className="ml-2 text-xs text-gray-400">
                                ${item.price.toFixed(2)} each
                              </span>
                            </div>

                            {/* Quantity */}
                            <div className="flex items-center justify-between sm:justify-start mt-4">

                              <div className="inline-flex items-center h-9 border border-gray-200 rounded-lg overflow-hidden">

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateQuantity(
                                      productId,
                                      item.variant,
                                      item.quantity - 1
                                    )
                                  }
                                  disabled={
                                    isUpdating ||
                                    item.quantity <= 1
                                  }
                                  className="w-9 h-full flex items-center justify-center text-gray-500 hover:text-[#4F39F6] hover:bg-gray-50 transition-colors disabled:opacity-30"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>

                                <span className="w-9 text-center text-sm font-semibold text-gray-700">
                                  {isUpdating
                                    ? '...'
                                    : item.quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateQuantity(
                                      productId,
                                      item.variant,
                                      item.quantity + 1
                                    )
                                  }
                                  disabled={isUpdating}
                                  className="w-9 h-full flex items-center justify-center text-gray-500 hover:text-[#4F39F6] hover:bg-gray-50 transition-colors disabled:opacity-30"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>

                              </div>

                            </div>

                          </div>
                        </div>
                      </div>

                      {/* Selected indicator */}
                      {isSelected && (
                        <div className="h-0.5 bg-[#4F39F6]" />
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </section>

          {/* ================= SUMMARY ================= */}
          <aside>
            <div className="lg:sticky lg:top-24">

              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">

                {/* Header */}
                <div className="px-5 sm:px-6 py-5 border-b border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Order Summary
                  </h2>

                  <p className="text-xs text-gray-400 mt-1">
                    Review your selected items
                  </p>
                </div>

                {!hasSelectedItems ? (
                  <div className="px-6 py-12 text-center">

                    <div className="w-12 h-12 rounded-xl bg-gray-50 mx-auto flex items-center justify-center mb-4">
                      <ShoppingBag className="w-5 h-5 text-gray-400" />
                    </div>

                    <p className="text-sm font-medium text-gray-700">
                      No items selected
                    </p>

                    <p className="text-xs text-gray-400 mt-1 leading-5">
                      Select at least one item to continue
                      to checkout.
                    </p>

                  </div>
                ) : (
                  <div className="p-5 sm:p-6">

                    {/* Summary Rows */}
                    <div className="space-y-3">

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">
                          Items
                        </span>

                        <span className="font-medium text-gray-800">
                          {selectedCount}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">
                          Subtotal
                        </span>

                        <span className="font-medium text-gray-800">
                          ${selectedPrice.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">
                          Shipping
                        </span>

                        <span className="font-semibold text-green-600">
                          Free
                        </span>
                      </div>

                    </div>

                    {/* Total */}
                    <div className="flex items-end justify-between mt-6 pt-5 border-t border-gray-100">

                      <div>
                        <p className="text-sm text-gray-500">
                          Total
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Including shipping
                        </p>
                      </div>

                      <span className="text-2xl font-bold text-gray-900">
                        ${selectedPrice.toFixed(2)}
                      </span>

                    </div>

                    {/* Checkout */}
                    <Link
                      href={checkoutUrl}
                      className="mt-6 w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#4F39F6] text-white text-sm font-semibold hover:bg-[#4330d5] transition-colors"
                    >
                      Proceed to Checkout
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    {/* Continue */}
                    <Link
                      href="/shop"
                      className="mt-4 flex items-center justify-center text-sm text-gray-500 hover:text-[#4F39F6] transition-colors"
                    >
                      Continue Shopping
                    </Link>

                  </div>
                )}
              </div>

              {/* Trust information */}
              {hasSelectedItems && (
                <div className="mt-4 bg-white border border-gray-100 rounded-2xl p-5">

                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#4F39F6]/8 flex items-center justify-center flex-shrink-0">
                      <ShoppingBag className="w-4 h-4 text-[#4F39F6]" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        Shopping with confidence
                      </p>

                      <p className="text-xs text-gray-400 leading-5 mt-1">
                        Your selected products are ready for
                        a secure checkout experience.
                      </p>
                    </div>
                  </div>

                </div>
              )}

            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}