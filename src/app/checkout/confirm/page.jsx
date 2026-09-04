'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { 
  Package, 
  Truck, 
  Shield, 
  CreditCard, 
  MapPin, 
  ChevronRight,
  CheckCircle,
  Clock,
  ArrowLeft,
  DollarSignIcon
} from 'lucide-react';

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
        variant: item.variant || {},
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
      
      // ✅ Remove ONLY the items that were ordered
      for (const item of items) {
        try {
          const variantString = JSON.stringify(item.variant || {});
          const response = await fetch(
            `/api/cart?productId=${item.productId}&variant=${encodeURIComponent(variantString)}`,
            { method: 'DELETE' }
          );
          const result = await response.json();
          console.log(`✅ Removed item from cart: ${item.productId}`, result);
        } catch (err) {
          console.error('Failed to remove item from cart:', err);
        }
      }
      
      // ✅ Refresh cart to update the count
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
        <div className="text-6xl mb-4">🎉</div>
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <CheckCircle className="w-4 h-4" />
          Order Confirmed
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Thank You for Your Order!</h2>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">
          We've received your order and will process it soon. You'll receive a confirmation email shortly.
        </p>
        <div className="bg-gray-50 rounded-2xl p-6 mb-6 max-w-sm mx-auto border border-gray-100">
          <p className="text-sm text-gray-500">Order Number</p>
          <p className="text-xl font-mono font-bold text-indigo-600">
            #{orderId?.slice(-8).toUpperCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/orders"
            className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <Package className="w-4 h-4" />
            View My Orders
          </Link>
          <Link
            href="/shop"
            className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors flex items-center gap-2"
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
        <div className="text-5xl mb-4">📦</div>
        <p className="text-gray-500">No order data found. Please go back to checkout.</p>
        <Link href="/cart" className="text-indigo-600 hover:underline mt-4 inline-block">
          Go to Cart
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-34">
      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 text-sm font-bold">✓</span>
          <span className="text-sm font-medium text-indigo-600">Cart</span>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300" />
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 text-sm font-bold">✓</span>
          <span className="text-sm font-medium text-indigo-600">Checkout</span>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-300" />
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold">3</span>
          <span className="text-sm font-medium text-indigo-600">Confirm</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-2 mb-6">
        <div className="h-1 flex-1 bg-indigo-600 rounded-full"></div>
        <div className="h-1 flex-1 bg-indigo-600 rounded-full"></div>
        <div className="h-1 flex-1 bg-indigo-600 rounded-full"></div>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Review Your Order</h2>
        <Link href="/checkout" className="text-sm text-gray-400 hover:text-indigo-600 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          Back to Checkout
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-800">Order Items</h3>
              <span className="ml-auto text-sm text-gray-400 bg-gray-50 px-2.5 py-0.5 rounded-full">
                {totalItems} items
              </span>
            </div>
            
            <div className="divide-y divide-gray-100">
              {items.map((item, index) => {
                const snapshot = item.productSnapshot || {};
                const thumbnail = snapshot.thumbnail || '';
                const name = snapshot.name || item.productName || 'Product';
                const variantDisplay = Object.values(item.variant || {}).join(' / ');
                const productId = item.productId;
                
                return (
                  <div key={index} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <Link href={`/product/${productId}`} className="flex-shrink-0">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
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
                      <div className="flex items-center gap-4 mt-1 text-sm">
                        <span className="text-gray-500">Qty: {item.quantity}</span>
                        <span className="font-semibold text-indigo-600">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-800">Shipping Address</h3>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 leading-relaxed">
              <p className="font-medium text-gray-800">{shippingAddress.fullName}</p>
              <p>{shippingAddress.address}</p>
              <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}</p>
              <p>{shippingAddress.country}</p>
              <p className="mt-2">📞 {shippingAddress.phone}</p>
              <p>📧 {shippingAddress.email}</p>
              {shippingAddress.notes && (
                <p className="mt-2 text-gray-500"><span className="font-medium">Notes:</span> {shippingAddress.notes}</p>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-800">Payment Method</h3>
            </div>
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-4">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <DollarSignIcon className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">Cash on Delivery</p>
                <p className="text-xs text-gray-500">Pay when you receive your order</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-gradient-to-br from-white to-gray-50/80 rounded-2xl border border-gray-200 shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-5 pb-4 border-b border-gray-200 flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" />
              Order Summary
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                <span className="font-medium">${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery Fee</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-sm pb-3 border-b border-gray-100">
                <span className="text-gray-600">Estimated Tax</span>
                <span className="font-medium">$0.00</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t-2 border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-indigo-600">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Secure
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Fast Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                Free Shipping
              </span>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Placing Order...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  Confirm Order
                  <ChevronRight className="w-5 h-5" />
                </span>
              )}
            </button>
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