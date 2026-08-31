'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session) {
      fetchOrders();
    }
  }, [session, status, router]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setError(data.message || 'Failed to load orders');
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '#ffc107';
      case 'processing':
        return '#17a2b8';
      case 'shipped':
        return '#007bff';
      case 'delivered':
        return '#28a745';
      case 'cancelled':
        return '#dc3545';
      default:
        return '#6c757d';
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
      padding: '4px 12px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '600',
      textTransform: 'capitalize',
    };
  };

  if (status === 'loading' || loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading orders...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>My Orders</h2>
        <Link
          href="/shop"
          style={{
            color: '#007bff',
            textDecoration: 'none',
            fontSize: '14px'
          }}
        >
          Continue Shopping →
        </Link>
      </div>

      {error && (
        <div style={{
          padding: '15px',
          background: '#f8d7da',
          color: '#721c24',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#f9f9f9',
          borderRadius: '8px'
        }}>
          <p style={{ fontSize: '18px', color: '#666' }}>You haven't placed any orders yet</p>
          <Link
            href="/shop"
            style={{
              display: 'inline-block',
              marginTop: '15px',
              padding: '10px 30px',
              background: '#007bff',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: '4px'
            }}
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div>
          {orders.map((order) => {
            const orderId = order._id || order.id;
            const statusStyle = getStatusBadge(order.status);

            return (
              <div
                key={orderId}
                style={{
                  background: 'white',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  border: '1px solid #eee',
                  marginBottom: '15px',
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'}
              >
                <Link
                  href={`/orders/${orderId}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  {/* Order Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px 20px',
                    borderBottom: '1px solid #f0f0f0',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div>
                      <span style={{ fontWeight: '600', color: '#333' }}>
                        Order #{order.orderNumber || orderId.slice(-8).toUpperCase()}
                      </span>
                      <span style={{ color: '#999', fontSize: '13px', marginLeft: '15px' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <div>
                      <span style={{
                        ...statusStyle,
                        display: 'inline-block',
                      }}>
                        {order.status || 'Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div style={{ padding: '15px 20px' }}>
                    <div style={{
                      display: 'flex',
                      gap: '15px',
                      flexWrap: 'wrap',
                      alignItems: 'center'
                    }}>
                      {/* First item thumbnail */}
                      {order.items && order.items.length > 0 && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}>
                          <div style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '6px',
                            overflow: 'hidden',
                            background: '#f5f5f5',
                            border: '1px solid #eee',
                            flexShrink: 0
                          }}>
                            {order.items[0].product?.thumbnail || order.items[0].productSnapshot?.thumbnail ? (
                              <img
                                src={order.items[0].product?.thumbnail || order.items[0].productSnapshot?.thumbnail}
                                alt=""
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover'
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
                                fontSize: '18px'
                              }}>
                                🛒
                              </div>
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: '500', fontSize: '14px', color: '#333' }}>
                              {order.items[0].product?.name || order.items[0].productSnapshot?.name || 'Product'}
                              {order.items.length > 1 && (
                                <span style={{ color: '#999', fontSize: '13px' }}>
                                  {' '}+ {order.items.length - 1} more item{order.items.length - 1 > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '13px', color: '#666' }}>
                              Qty: {order.totalItems || order.items.reduce((sum, item) => sum + item.quantity, 0)}
                            </div>
                          </div>
                        </div>
                      )}

                      <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                        <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745' }}>
                          ${order.totalPrice?.toFixed(2) || '0.00'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#999' }}>
                          {order.items?.length || 0} items
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* View Details Link */}
                  <div style={{
                    padding: '10px 20px',
                    borderTop: '1px solid #f0f0f0',
                    textAlign: 'right'
                  }}>
                    <span style={{
                      color: '#007bff',
                      fontSize: '13px',
                      fontWeight: '500'
                    }}>
                      View Details →
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}