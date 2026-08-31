'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function AdminOrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    // Check if user is admin
    if (session?.user?.role !== 'admin') {
      router.push('/');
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
      const response = await fetch('/api/admin/orders');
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

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setOrders(orders.map(order => 
          order._id === orderId ? { ...order, status: newStatus } : order
        ));
      } else {
        alert(data.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Update order error:', error);
      alert('Something went wrong');
    } finally {
      setUpdating(null);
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

  const getStatusOptions = () => {
    return ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  };

  const filteredOrders = orders.filter(order => {
    // Filter by status
    if (filter !== 'all' && order.status !== filter) {
      return false;
    }
    
    // Search by order number or customer name
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const orderNumber = order.orderNumber || order._id.slice(-8).toUpperCase();
      const customerName = order.shippingAddress?.fullName || '';
      return orderNumber.toLowerCase().includes(term) || 
             customerName.toLowerCase().includes(term);
    }
    
    return true;
  });

  const getOrderStats = () => {
    const total = orders.length;
    const pending = orders.filter(o => o.status === 'Pending').length;
    const processing = orders.filter(o => o.status === 'Processing').length;
    const shipped = orders.filter(o => o.status === 'Shipped').length;
    const delivered = orders.filter(o => o.status === 'Delivered').length;
    const cancelled = orders.filter(o => o.status === 'Cancelled').length;
    const revenue = orders
      .filter(o => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    return { total, pending, processing, shipped, delivered, cancelled, revenue };
  };

  const stats = getOrderStats();

  if (status === 'loading' || loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p style={{ color: '#c62828' }}>Error: {error}</p>
        <button
          onClick={fetchOrders}
          style={{
            marginTop: '10px',
            padding: '8px 20px',
            background: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Order Management</h2>
        <span style={{ color: '#666', fontSize: '14px' }}>
          {orders.length} total orders
        </span>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginBottom: '25px'
      }}>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>{stats.total}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Total Orders</div>
        </div>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ffc107' }}>{stats.pending}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Pending</div>
        </div>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#17a2b8' }}>{stats.processing}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Processing</div>
        </div>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>{stats.shipped}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Shipped</div>
        </div>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>{stats.delivered}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Delivered</div>
        </div>
        <div style={{ background: 'white', padding: '15px', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc3545' }}>${stats.revenue.toFixed(2)}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>Revenue</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap',
        marginBottom: '20px',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '6px 16px',
              background: filter === 'all' ? '#007bff' : '#f5f5f5',
              color: filter === 'all' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setFilter('Pending')}
            style={{
              padding: '6px 16px',
              background: filter === 'Pending' ? '#ffc107' : '#f5f5f5',
              color: filter === 'Pending' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setFilter('Processing')}
            style={{
              padding: '6px 16px',
              background: filter === 'Processing' ? '#17a2b8' : '#f5f5f5',
              color: filter === 'Processing' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Processing ({stats.processing})
          </button>
          <button
            onClick={() => setFilter('Shipped')}
            style={{
              padding: '6px 16px',
              background: filter === 'Shipped' ? '#007bff' : '#f5f5f5',
              color: filter === 'Shipped' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Shipped ({stats.shipped})
          </button>
          <button
            onClick={() => setFilter('Delivered')}
            style={{
              padding: '6px 16px',
              background: filter === 'Delivered' ? '#28a745' : '#f5f5f5',
              color: filter === 'Delivered' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Delivered ({stats.delivered})
          </button>
          <button
            onClick={() => setFilter('Cancelled')}
            style={{
              padding: '6px 16px',
              background: filter === 'Cancelled' ? '#dc3545' : '#f5f5f5',
              color: filter === 'Cancelled' ? 'white' : '#333',
              border: 'none',
              borderRadius: '20px',
              cursor: 'pointer',
              fontSize: '13px',
            }}
          >
            Cancelled ({stats.cancelled})
          </button>
        </div>

        <div style={{ flex: '1', minWidth: '200px' }}>
          <input
            type="text"
            placeholder="Search by order # or customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 14px',
              border: '1px solid #ddd',
              borderRadius: '20px',
              fontSize: '14px',
            }}
          />
        </div>

        <button
          onClick={fetchOrders}
          style={{
            padding: '8px 20px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Refresh
        </button>
      </div>

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          background: '#f9f9f9',
          borderRadius: '8px'
        }}>
          <p style={{ color: '#666' }}>No orders found</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            background: 'white',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          }}>
            <thead>
              <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #eee' }}>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Order #
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Customer
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Date
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Items
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Total
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Status
                </th>
                <th style={{ padding: '12px 15px', textAlign: 'left', fontSize: '13px', fontWeight: '600', color: '#666' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order, index) => {
                const orderId = order._id || order.id;
                const statusBadge = getStatusBadge(order.status);
                const isUpdating = updating === orderId;

                return (
                  <tr
                    key={orderId}
                    style={{
                      borderBottom: index < filteredOrders.length - 1 ? '1px solid #f0f0f0' : 'none',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                  >
                    <td style={{ padding: '12px 15px', fontSize: '14px' }}>
                      <Link
                        href={`/orders/${orderId}`}
                        style={{ color: '#007bff', textDecoration: 'none' }}
                      >
                        #{order.orderNumber || orderId.slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td style={{ padding: '12px 15px', fontSize: '14px' }}>
                      {order.shippingAddress?.fullName || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 15px', fontSize: '14px', color: '#666' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px 15px', fontSize: '14px' }}>
                      {order.totalItems || order.items?.length || 0}
                    </td>
                    <td style={{ padding: '12px 15px', fontSize: '14px', fontWeight: '600', color: '#28a745' }}>
                      ${order.totalPrice?.toFixed(2) || '0.00'}
                    </td>
                    <td style={{ padding: '12px 15px' }}>
                      <span style={statusBadge}>{order.status}</span>
                    </td>
                    <td style={{ padding: '12px 15px' }}>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(orderId, e.target.value)}
                        disabled={isUpdating}
                        style={{
                          padding: '4px 8px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '13px',
                          background: 'white',
                          cursor: isUpdating ? 'not-allowed' : 'pointer',
                          opacity: isUpdating ? 0.6 : 1,
                        }}
                      >
                        {getStatusOptions().map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                      {isUpdating && (
                        <span style={{ fontSize: '12px', color: '#666', marginLeft: '8px' }}>
                          Updating...
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}