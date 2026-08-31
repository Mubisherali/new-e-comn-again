'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { data: session, status } = useSession();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [itemCount, setItemCount] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  // ✅ Wait for session to load before fetching cart
  useEffect(() => {
    if (status === 'loading') return; // ✅ Don't fetch while loading
    
    if (session) {
      fetchCart();
    } else {
      setCart(null);
      setItemCount(0);
      setTotalPrice(0);
    }
  }, [session, status]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/cart');
      const data = await response.json();
      if (data.success) {
        setCart(data.cart);
        setItemCount(data.cart?.totalItems || 0);
        setTotalPrice(data.cart?.totalPrice || 0);
      }
    } catch (error) {
      console.error('Fetch cart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, variant, quantity = 1) => {
    if (!session) {
      alert('Please login to add items to cart');
      return false;
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, variant, quantity }),
      });

      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
        setItemCount(data.cart?.totalItems || 0);
        setTotalPrice(data.cart?.totalPrice || 0);
        return true;
      } else {
        alert(data.message || 'Failed to add to cart');
        return false;
      }
    } catch (error) {
      console.error('Add to cart error:', error);
      alert('Something went wrong');
      return false;
    }
  };

  const updateQuantity = async (productId, variant, quantity) => {
    try {
      const response = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, variant, quantity }),
      });

      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
        setItemCount(data.cart?.totalItems || 0);
        setTotalPrice(data.cart?.totalPrice || 0);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update quantity error:', error);
      return false;
    }
  };

  const removeFromCart = async (productId, variant) => {
    try {
      const variantString = JSON.stringify(variant);
      const response = await fetch(
        `/api/cart?productId=${productId}&variant=${encodeURIComponent(variantString)}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (data.success) {
        setCart(data.cart);
        setItemCount(data.cart?.totalItems || 0);
        setTotalPrice(data.cart?.totalPrice || 0);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Remove from cart error:', error);
      return false;
    }
  };

  const clearCart = () => {
    setCart(null);
    setItemCount(0);
    setTotalPrice(0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemCount,
        totalPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        fetchCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}