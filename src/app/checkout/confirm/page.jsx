'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';

export default function OrderConfirmationPage() {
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
          variant: item.variant,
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
        
        // Clear cart items that were ordered
        for (const item of items) {
          await fetch('/api/cart', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              productId: item.productId,
              variant: item.variant,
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
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '20px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎉</div>
        <h2 style={{ marginBottom: '10px' }}>Order Placed Successfully!</h2>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Thank you for your order. We'll process it soon.
        </p>
        <div style={{
          background: '#f5f5f5',
          padding: '15px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          <p style={{ margin: '0' }}>
            <span style={{ fontWeight: 'bold' }}>Order ID:</span>{' '}
            <span style={{ color: '#007bff' }}>#{orderId?.slice(-8).toUpperCase()}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/orders"
            style={{
              padding: '12px 30px',
              background: '#007bff',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
            }}
          >
            View My Orders
          </Link>
          <Link
            href="/shop"
            style={{
              padding: '12px 30px',
              background: '#f5f5f5',
              color: '#333',
              textDecoration: 'none',
              borderRadius: '6px',
            }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0 || !shippingAddress) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '20px', textAlign: 'center' }}>
        <p>No order data found. Please go back to checkout.</p>
        <Link href="/cart" style={{ color: '#007bff', textDecoration: 'underline' }}>
          Go to Cart
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '20px' }}>
      <h2 style={{ marginBottom: '20px' }}>Review Your Order</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* Left Column - Order Details */}
        <div>
          {/* Order Items */}
          <div style={{
            background: 'white',
            padding: '25px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #eee',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: '0 0 15px 0' }}>Order Items ({totalItems} items)</h3>
            
            {items.map((item, index) => {
              const snapshot = item.productSnapshot || {};
              const thumbnail = snapshot.thumbnail || '';
              const name = snapshot.name || item.productName || 'Product';
              const variantDisplay = Object.values(item.variant || {}).join(' / ');
              const productId = item.productId;
              
              return (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: '15px',
                    padding: '12px 0',
                    borderBottom: index < items.length - 1 ? '1px solid #f0f0f0' : 'none',
                    alignItems: 'center',
                  }}
                >
                  <Link href={`/product/${productId}`}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      background: '#f5f5f5',
                      border: '1px solid #eee',
                    }}>
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#ccc',
                          fontSize: '24px'
                        }}>
                          🛒
                        </div>
                      )}
                    </div>
                  </Link>

                  <div style={{ flex: '1' }}>
                    <Link
                      href={`/product/${productId}`}
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <div style={{ fontWeight: '500', fontSize: '15px' }}>{name}</div>
                    </Link>
                    {variantDisplay && (
                      <div style={{ fontSize: '13px', color: '#888' }}>{variantDisplay}</div>
                    )}
                    <div style={{ display: 'flex', gap: '15px', marginTop: '3px', fontSize: '14px' }}>
                      <span>Qty: {item.quantity}</span>
                      <span style={{ fontWeight: '600', color: '#007bff' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shipping Address */}
          <div style={{
            background: 'white',
            padding: '25px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #eee',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: '0 0 15px 0' }}>Shipping Address</h3>
            <div style={{ lineHeight: '1.8' }}>
              <p style={{ margin: 0 }}><strong>{shippingAddress.fullName}</strong></p>
              <p style={{ margin: 0 }}>{shippingAddress.address}</p>
              <p style={{ margin: 0 }}>
                {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
              </p>
              <p style={{ margin: 0 }}>{shippingAddress.country}</p>
              <p style={{ margin: 0 }}>📞 {shippingAddress.phone}</p>
              <p style={{ margin: 0 }}>📧 {shippingAddress.email}</p>
              {shippingAddress.notes && (
                <p style={{ margin: '5px 0 0 0', color: '#666' }}>
                  <strong>Notes:</strong> {shippingAddress.notes}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div style={{
            background: 'white',
            padding: '25px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #eee'
          }}>
            <h3 style={{ margin: '0 0 15px 0' }}>Payment Method</h3>
            <p style={{ margin: 0 }}>💵 Cash on Delivery</p>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          border: '1px solid #eee',
          height: 'fit-content',
          position: 'sticky',
          top: '80px'
        }}>
          <h3 style={{ margin: '0 0 20px 0', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
            Order Summary
          </h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Subtotal ({totalItems} items)</span>
            <span>${totalPrice.toFixed(2)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Shipping</span>
            <span style={{ color: '#2e7d32' }}>Free</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Tax</span>
            <span>$0.00</span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingTop: '15px',
            borderTop: '2px solid #eee',
            marginBottom: '20px'
          }}>
            <span style={{ fontWeight: 'bold', fontSize: '18px' }}>Total</span>
            <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#28a745' }}>
              ${totalPrice.toFixed(2)}
            </span>
          </div>

          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              background: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '18px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? 'Placing Order...' : 'Confirm Order'}
          </button>

          <Link
            href="/checkout"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: '12px',
              color: '#666',
              textDecoration: 'none',
              fontSize: '14px'
            }}
          >
            ← Back to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}