'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';

export default function CheckoutPage() {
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

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Pakistan',
    notes: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    try {
      const itemsParam = searchParams.get('items');
      if (itemsParam) {
        const parsedItems = JSON.parse(decodeURIComponent(itemsParam));
        
        const enrichedItems = parsedItems.map(item => ({
          ...item,
          productSnapshot: item.productSnapshot || {
            name: item.productName || 'Product',
            thumbnail: item.productThumbnail || '',
            category: item.productCategory || '',
          }
        }));
        
        setItems(enrichedItems);
        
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
      console.error('Error parsing items:', error);
      router.push('/cart');
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        email: session.user.email || '',
        fullName: session.user.name || '',
      }));
    }
  }, [session]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const addressData = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      zipCode: formData.zipCode,
      country: formData.country,
      notes: formData.notes,
    };

    const itemsData = items.map(item => ({
      productId: item.productId,
      variant: item.variant,
      quantity: item.quantity,
      price: item.price,
      productSnapshot: item.productSnapshot || {},
    }));

    router.push(
      `/checkout/confirm?items=${encodeURIComponent(JSON.stringify(itemsData))}&address=${encodeURIComponent(JSON.stringify(addressData))}`
    );
  } catch (error) {
    console.error('Checkout error:', error);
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

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', padding: '20px', textAlign: 'center' }}>
        <p>No items to checkout. Please go back to your cart.</p>
        <Link href="/cart" style={{ color: '#007bff', textDecoration: 'underline' }}>
          Go to Cart
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <h2>Checkout</h2>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        {/* Checkout Form */}
        <div>
          <form onSubmit={handleSubmit}>
            <div style={{
              background: 'white',
              padding: '25px',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              border: '1px solid #eee',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: '0 0 20px 0' }}>Shipping Address</h3>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Address *</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="2"
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                  />
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>State *</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Zip Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    required
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                  />
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Country *</label>
                  <select
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                    style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                  >
                    <option value="Pakistan">Pakistan</option>
                    <option value="India">India</option>
                    <option value="USA">USA</option>
                    <option value="UK">UK</option>
                    <option value="Canada">Canada</option>
                    <option value="Australia">Australia</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '0' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>Order Notes (Optional)</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="2"
                  placeholder="Any special instructions..."
                  style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>
            </div>

            <button
              type="submit"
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
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>
        </div>

        {/* Order Summary with Clickable Products */}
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

          {/* Items List with Clickable Products */}
          <div style={{ marginBottom: '15px', maxHeight: '350px', overflowY: 'auto' }}>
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
                    gap: '12px',
                    padding: '10px 0',
                    borderBottom: '1px solid #f0f0f0',
                    alignItems: 'center',
                  }}
                >
                  {/* ✅ Clickable Product Thumbnail */}
                  <Link
                    href={`/product/${productId}`}
                    style={{ flexShrink: 0 }}
                  >
                    <div style={{
                      width: '55px',
                      height: '55px',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      background: '#f5f5f5',
                      border: '1px solid #eee',
                      transition: 'transform 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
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
                          fontSize: '20px'
                        }}>
                          🛒
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* ✅ Clickable Product Name */}
                  <div style={{ flex: '1', minWidth: '0' }}>
                    <Link
                      href={`/product/${productId}`}
                      style={{
                        textDecoration: 'none',
                        color: 'inherit',
                        display: 'block'
                      }}
                    >
                      <div style={{
                        fontWeight: '500',
                        fontSize: '14px',
                        color: '#333',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        transition: 'color 0.2s',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => e.target.style.color = '#007bff'}
                      onMouseLeave={(e) => e.target.style.color = '#333'}
                      >
                        {name}
                      </div>
                    </Link>
                    {variantDisplay && (
                      <div style={{
                        fontSize: '12px',
                        color: '#888',
                        marginTop: '1px'
                      }}>
                        {variantDisplay}
                      </div>
                    )}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '3px'
                    }}>
                      <span style={{ fontSize: '13px', color: '#666' }}>
                        Qty: {item.quantity}
                      </span>
                      <span style={{ fontSize: '14px', fontWeight: '600', color: '#007bff' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Totals */}
          <div style={{ borderTop: '1px solid #eee', paddingTop: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#666' }}>Subtotal ({totalItems} items)</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#666' }}>Shipping</span>
              <span style={{ color: '#2e7d32' }}>Free</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#666' }}>Payment Method</span>
              <span style={{ fontSize: '13px' }}>Cash on Delivery</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '12px',
              borderTop: '2px solid #eee',
              marginTop: '5px'
            }}>
              <span style={{ fontWeight: 'bold', fontSize: '18px' }}>Total</span>
              <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#28a745' }}>
                ${totalPrice.toFixed(2)}
              </span>
            </div>
          </div>

          <Link
            href="/cart"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: '15px',
              color: '#666',
              textDecoration: 'none',
              fontSize: '14px'
            }}
          >
            ← Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}