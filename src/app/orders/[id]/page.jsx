'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session && id) {
      fetchOrderDetails();
    }
  }, [session, status, router, id]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();

      if (data.success) {
        setOrder(data.order);
      } else {
        setError(data.message || 'Order not found');
      }
    } catch (error) {
      console.error('Fetch order error:', error);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      'Pending': { bg: '#fff3cd', color: '#856404' },
      'Processing': { bg: '#d1ecf1', color: '#0c5460' },
      'Shipped': { bg: '#cce5ff', color: '#004085' },
      'Delivered': { bg: '#d4edda', color: '#155724' },
      'Cancelled': { bg: '#f8d7da', color: '#721c24' },
    };

    const style = colors[status] || { bg: '#e2e3e5', color: '#383d41' };

    return {
      background: style.bg,
      color: style.color,
      padding: '6px 16px',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: '600',
      textTransform: 'capitalize',
      display: 'inline-block',
    };
  };

  const getStatusTimeline = () => {
    const steps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentIndex = steps.indexOf(order?.status);
    
    return steps.map((step, index) => {
      const isCompleted = index <= currentIndex;
      const isActive = index === currentIndex;
      
      return {
        step,
        isCompleted,
        isActive,
        isUpcoming: !isCompleted,
      };
    });
  };

  if (status === 'loading' || loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p style={{ color: '#c62828' }}>{error || 'Order not found'}</p>
        <Link href="/orders" style={{ color: '#007bff', textDecoration: 'underline' }}>
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const statusBadge = getStatusBadge(order.status);
  const timeline = getStatusTimeline();

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <Link href="/orders" style={{ color: '#007bff', textDecoration: 'none', fontSize: '14px' }}>
            ← Back to Orders
          </Link>
          <h2 style={{ margin: '10px 0 5px 0' }}>
            Order #{order.orderNumber || order._id?.slice(-8).toUpperCase()}
          </h2>
          <p style={{ color: '#666', fontSize: '14px', margin: 0 }}>
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={statusBadge}>{order.status}</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#28a745', marginTop: '8px' }}>
            ${order.totalPrice?.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Order Status Timeline */}
      <div style={{
        background: 'white',
        padding: '25px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        border: '1px solid #eee',
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '16px' }}>Order Status</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
          {/* Timeline Line */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '30px',
            right: '30px',
            height: '3px',
            background: '#e0e0e0',
            zIndex: 0,
          }}>
            <div style={{
              width: `${timeline.filter(s => s.isCompleted).length / (timeline.length - 1) * 100}%`,
              height: '100%',
              background: '#28a745',
              transition: 'width 0.5s ease',
            }} />
          </div>

          {timeline.map((item, index) => (
            <div key={index} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              zIndex: 1,
              flex: 1,
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: item.isCompleted ? '#28a745' : item.isActive ? '#007bff' : '#e0e0e0',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                border: item.isActive ? '3px solid #007bff' : 'none',
                boxShadow: item.isActive ? '0 0 0 4px rgba(0,123,255,0.2)' : 'none',
              }}>
                {item.isCompleted ? '✓' : index + 1}
              </div>
              <div style={{
                fontSize: '12px',
                color: item.isCompleted ? '#28a745' : item.isActive ? '#007bff' : '#999',
                fontWeight: item.isActive ? '600' : 'normal',
                marginTop: '8px',
                textAlign: 'center',
              }}>
                {item.step}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Items */}
      <div style={{
        background: 'white',
        padding: '25px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        border: '1px solid #eee',
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>
          Order Items ({order.totalItems || order.items?.length || 0} items)
        </h3>

        {order.items?.map((item, index) => {
          const product = item.product;
          const snapshot = item.productSnapshot || {};
          const productId = product?._id || product?.id || item.product;
          const name = product?.name || snapshot.name || 'Product';
          const thumbnail = product?.thumbnail || snapshot.thumbnail || '';
          const variantDisplay = Object.values(item.variant || {}).join(' / ');

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '15px',
                padding: '12px 0',
                borderBottom: index < order.items.length - 1 ? '1px solid #f0f0f0' : 'none',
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
                  flexShrink: 0,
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
                      fontSize: '20px',
                    }}>
                      🛒
                    </div>
                  )}
                </div>
              </Link>

              <div style={{ flex: 1 }}>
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
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Shipping Address</h3>
        <div style={{ lineHeight: '1.8' }}>
          <p style={{ margin: 0 }}><strong>{order.shippingAddress?.fullName}</strong></p>
          <p style={{ margin: 0 }}>{order.shippingAddress?.address}</p>
          <p style={{ margin: 0 }}>
            {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
          </p>
          <p style={{ margin: 0 }}>{order.shippingAddress?.country}</p>
          <p style={{ margin: 0 }}>📞 {order.shippingAddress?.phone}</p>
          <p style={{ margin: 0 }}>📧 {order.shippingAddress?.email}</p>
          {order.shippingAddress?.notes && (
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>
              <strong>Notes:</strong> {order.shippingAddress.notes}
            </p>
          )}
        </div>
      </div>

      {/* Payment & Order Summary */}
      <div style={{
        background: 'white',
        padding: '25px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        border: '1px solid #eee',
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px' }}>Payment & Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <p style={{ margin: '5px 0' }}>
              <span style={{ color: '#666' }}>Payment Method:</span>{' '}
              <strong>{order.paymentMethod || 'Cash on Delivery'}</strong>
            </p>
            <p style={{ margin: '5px 0' }}>
              <span style={{ color: '#666' }}>Order Status:</span>{' '}
              <strong>{order.status}</strong>
            </p>
            <p style={{ margin: '5px 0' }}>
              <span style={{ color: '#666' }}>Order Date:</span>{' '}
              <strong>{new Date(order.createdAt).toLocaleDateString()}</strong>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
              <span style={{ color: '#666' }}>Subtotal:</span>
              <span>${order.totalPrice?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
              <span style={{ color: '#666' }}>Shipping:</span>
              <span style={{ color: '#2e7d32' }}>Free</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderTop: '2px solid #eee', marginTop: '5px' }}>
              <span style={{ fontWeight: 'bold', fontSize: '16px' }}>Total:</span>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#28a745' }}>
                ${order.totalPrice?.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{
        display: 'flex',
        gap: '15px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        marginTop: '10px',
      }}>
        <Link
          href="/shop"
          style={{
            padding: '12px 30px',
            background: '#007bff',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => e.target.style.background = '#0056b3'}
          onMouseLeave={(e) => e.target.style.background = '#007bff'}
        >
          Continue Shopping
        </Link>
        {order.status === 'Pending' && (
          <button
            onClick={() => alert('Cancel order functionality coming soon!')}
            style={{
              padding: '12px 30px',
              background: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.target.style.background = '#c82333'}
            onMouseLeave={(e) => e.target.style.background = '#dc3545'}
          >
            Cancel Order
          </button>
        )}
      </div>
    </div>
  );
}