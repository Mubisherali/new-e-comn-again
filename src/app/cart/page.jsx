'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';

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

  useEffect(() => {
    if (cart?.items) {
      const initialSelected = {};
      cart.items.forEach((item) => {
        const key = getItemKey(item);
        initialSelected[key] = true;
      });
      setSelectedItems(initialSelected);
    }
  }, [cart]);

  const getItemKey = (item) => {
    const productId = item.product?._id || item.product?.id || item.product;
    return `${productId}-${JSON.stringify(item.variant)}`;
  };

  const handleToggleSelect = (item) => {
    const key = getItemKey(item);
    setSelectedItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSelectAll = () => {
    const allSelected = cart.items.every((item) => {
      const key = getItemKey(item);
      return selectedItems[key];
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
    await removeFromCart(productId, variant);
    setRemoving(null);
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
  const allSelected = cart?.items?.every((item) => {
    const key = getItemKey(item);
    return selectedItems[key];
  });
  const hasSelectedItems = selectedCount > 0;

  if (status === 'loading' || loading) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <p>Loading cart...</p>
      </div>
    );
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
        <h2>Shopping Cart</h2>
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: '#f9f9f9',
          borderRadius: '8px',
          marginTop: '20px'
        }}>
          <p style={{ fontSize: '18px', color: '#666' }}>Your cart is empty</p>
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
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '20px' }}>
      <h2>Shopping Cart</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        {itemCount} item{itemCount !== 1 ? 's' : ''} in your cart
        {hasSelectedItems && (
          <span style={{ marginLeft: '10px', color: '#007bff' }}>
            ({selectedCount} selected for checkout)
          </span>
        )}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        <div>
          {cart.items.length > 1 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 0',
              borderBottom: '2px solid #eee',
              marginBottom: '10px'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleSelectAll}
                  style={{
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer',
                    accentColor: '#007bff'
                  }}
                />
                {allSelected ? 'Deselect All' : 'Select All'}
              </label>
            </div>
          )}

          {cart.items.map((item) => {
            const product = item.product;
            const productId = product?._id || product?.id || item.product;
            const variantDisplay = Object.values(item.variant || {}).join(' / ');
            const isUpdating = updating === productId;
            const isRemoving = removing === productId;
            const key = getItemKey(item);
            const isSelected = selectedItems[key];

            return (
              <div
                key={key}
                style={{
                  display: 'flex',
                  gap: '15px',
                  padding: '15px',
                  borderBottom: '1px solid #eee',
                  alignItems: 'center',
                  background: isSelected ? 'white' : '#f9f9f9',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  opacity: isSelected ? 1 : 0.6,
                  transition: 'all 0.2s ease'
                }}
              >
                <label style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelect(item)}
                    style={{
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer',
                      accentColor: '#007bff'
                    }}
                  />
                </label>

                <Link href={`/product/${productId}`}>
                  <img
                    src={product?.thumbnail || item.productSnapshot?.thumbnail || '/placeholder.jpg'}
                    alt={product?.name || item.productSnapshot?.name}
                    style={{
                      width: '70px',
                      height: '70px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      border: '1px solid #eee'
                    }}
                  />
                </Link>

                <div style={{ flex: '1' }}>
                  <Link
                    href={`/product/${productId}`}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    <h4 style={{ margin: '0 0 3px 0', fontSize: '15px' }}>
                      {product?.name || item.productSnapshot?.name}
                    </h4>
                  </Link>
                  {variantDisplay && (
                    <p style={{ margin: '0 0 3px 0', fontSize: '12px', color: '#666' }}>
                      {variantDisplay}
                    </p>
                  )}
                  <p style={{ margin: '0', fontSize: '16px', fontWeight: 'bold', color: '#007bff' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity - 1)}
                    disabled={isUpdating || item.quantity <= 1}
                    style={{
                      padding: '3px 8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      background: 'white',
                      cursor: item.quantity > 1 ? 'pointer' : 'not-allowed',
                      opacity: item.quantity > 1 ? 1 : 0.5
                    }}
                  >
                    -
                  </button>
                  <span style={{ minWidth: '25px', textAlign: 'center', fontSize: '14px' }}>
                    {isUpdating ? '...' : item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(productId, item.variant, item.quantity + 1)}
                    disabled={isUpdating}
                    style={{
                      padding: '3px 8px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => handleRemoveItem(productId, item.variant)}
                  disabled={isRemoving}
                  style={{
                    padding: '4px 10px',
                    background: 'transparent',
                    border: 'none',
                    color: '#dc3545',
                    cursor: 'pointer',
                    fontSize: '16px',
                    opacity: isRemoving ? 0.5 : 1
                  }}
                >
                  {isRemoving ? '⏳' : '✕'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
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

          {!hasSelectedItems ? (
            <p style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>
              Please select at least one item to checkout
            </p>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Selected ({selectedCount} items)</span>
                <span>${selectedPrice.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Shipping</span>
                <span style={{ color: '#2e7d32' }}>Free</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
                <span style={{ fontWeight: 'bold' }}>Total</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#007bff' }}>
                  ${selectedPrice.toFixed(2)}
                </span>
              </div>

              {/* ✅ Updated Checkout Link with Product Snapshot */}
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
                style={{
                  display: 'block',
                  textAlign: 'center',
                  padding: '14px',
                  background: '#007bff',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '6px',
                  fontWeight: '600',
                  fontSize: '16px',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.background = '#0056b3'}
                onMouseLeave={(e) => e.target.style.background = '#007bff'}
              >
                Proceed to Checkout ({selectedCount} items)
              </Link>
            </>
          )}

          <Link
            href="/shop"
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: '10px',
              color: '#666',
              textDecoration: 'none',
              fontSize: '14px'
            }}
          >
            Continue Shopping →
          </Link>
        </div>
      </div>
    </div>
  );
}