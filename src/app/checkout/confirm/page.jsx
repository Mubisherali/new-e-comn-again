'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';

function OrderConfirmationContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart, fetchCart } = useCart();
  
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [items, setItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [shippingAddress, setShippingAddress] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    try {
      const itemsParam = searchParams.get('items');
      const addressParam = searchParams.get('address');
      
      if (itemsParam && addressParam) {
        const parsedItems = JSON.parse(decodeURIComponent(itemsParam));
        const parsedAddress = JSON.parse(decodeURIComponent(addressParam));
        
        const enrichedItems = parsedItems.map(item => ({
          ...item,
          productSnapshot: item.productSnapshot || {
            name: item.productName || 'Product',
            thumbnail: item.productThumbnail || '',
            category: item.productCategory || '',
          }
        }));
        
        setItems(enrichedItems);
        setShippingAddress(parsedAddress);
        
        let total = 0;
        let count = 0;
        enrichedItems.forEach(item => {
          total += item.price * item.quantity;
          count += item.quantity;
        });
        setTotalPrice(total);
        setTotalItems(count);
      } else {
        router.push('/cart');
      }
    } catch (error) {
      console.error('Error parsing data:', error);
      router.push('/cart');
    }
  }, [searchParams, router]);

  const handlePlaceOrder = async () => {
    setLoading(true);

    try {
      const orderData = {
        items: items.map(item => ({
          product: item.productId,
          // ✅ Handle both simple and variant products
          variant: item.variant || {}, // Empty object for simple products
          quantity: item.quantity,
          price: item.price,
          productSnapshot: item.productSnapshot || {},
        })),
        totalPrice,
        totalItems,
        shippingAddress,
        paymentMethod: 'Cash on Delivery',
        status: 'Pending',
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setOrderId(data.order._id || data.order.id);
        setOrderPlaced(true);
        
        for (const item of items) {
          await fetch('/api/cart', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: item.productId,
              variant: item.variant || {},
            }),
          });
        }
        
        await fetchCart();
      } else {
        alert(data.message || 'Failed to place order');
      }
    } catch (error) {
      console.error('Order error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Order Placed Successfully!</h2>
        <p className="text-gray-500 mb-6">Thank you for your order. We'll process it soon.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-6 inline-block">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Order ID:</span>{' '}
            <span className="text-indigo-600 font-mono font-bold">
              #{orderId?.slice(-8).toUpperCase()}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            href="/orders"
            className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors"
          >
            View My Orders
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0 || !shippingAddress) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24 text-center">
        <p className="text-gray-500">No order data found. Please go back to checkout.</p>
        <Link href="/cart" className="text-indigo-600 hover:underline mt-4 inline-block">
          Go to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Review Your Order</h2>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Items ({totalItems} items)</h3>
            
            {items.map((item, index) => {
              const snapshot = item.productSnapshot || {};
              const thumbnail = snapshot.thumbnail || '';
              const name = snapshot.name || item.productName || 'Product';
              const variantDisplay = Object.values(item.variant || {}).join(' / ');
              const productId = item.productId;
              
              return (
                <div
                  key={index}
                  className="flex gap-4 py-3 border-b border-gray-100 last:border-0"
                >
                  <Link href={`/product/${productId}`} className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl text-gray-300">
                          🛒
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${productId}`}
                      className="font-medium text-gray-800 hover:text-indigo-600 transition-colors"
                    >
                      {name}
                    </Link>
                    {variantDisplay && (
                      <p className="text-xs text-gray-400">{variantDisplay}</p>
                    )}
                    <div className="flex gap-4 mt-1 text-sm">
                      <span>Qty: {item.quantity}</span>
                      <span className="font-medium text-indigo-600">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Shipping Address</h3>
            <div className="text-sm text-gray-600 leading-relaxed">
              <p className="font-medium text-gray-800">{shippingAddress.fullName}</p>
              <p>{shippingAddress.address}</p>
              <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}</p>
              <p>{shippingAddress.country}</p>
              <p className="mt-1">📞 {shippingAddress.phone}</p>
              <p>📧 {shippingAddress.email}</p>
              {shippingAddress.notes && (
                <p className="mt-2 text-gray-500"><span className="font-medium">Notes:</span> {shippingAddress.notes}</p>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Method</h3>
            <p className="text-sm text-gray-600">💵 Cash on Delivery</p>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-5 pb-4 border-b border-gray-100">
              Order Summary
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                <span className="font-medium">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tax</span>
                <span className="font-medium">$0.00</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-indigo-600">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full mt-6 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Placing Order...' : 'Confirm Order'}
            </button>

            <Link
              href="/checkout"
              className="block text-center text-sm text-gray-400 hover:text-indigo-600 transition-colors mt-3"
            >
              ← Back to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">Loading...</p>
          </div>
        </div>
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  );
}