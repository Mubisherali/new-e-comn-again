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

  useEffect(() => {
    if (status === 'loading') return;
    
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

    // ✅ DEBUG: Log what's being sent
    console.log('🔍 CartContext - addToCart received:', {
      productId,
      variant,
      variantType: typeof variant,
      variantKeys: variant ? Object.keys(variant) : 'empty',
      quantity
    });

    try {
      // ✅ Ensure variant is a plain object (convert from Map if needed)
      let plainVariant = {};
      if (variant) {
        // If it's a Map or has toObject method (Mongoose Map)
        if (typeof variant === 'object') {
          if (variant.toObject && typeof variant.toObject === 'function') {
            plainVariant = variant.toObject();
          } else if (variant.constructor && variant.constructor.name === 'Map') {
            plainVariant = Object.fromEntries(variant);
          } else {
            plainVariant = { ...variant };
          }
        }
      }

      // ✅ DEBUG: Log the final variant being sent
      console.log('🔍 CartContext - sending to API:', {
        productId,
        variant: plainVariant,
        quantity
      });

      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          productId, 
          variant: plainVariant, 
          quantity 
        }),
      });

      const data = await response.json();

      // ✅ DEBUG: Log API response
      console.log('🔍 CartContext - API response:', data);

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
      // ✅ Ensure variant is a plain object
      let plainVariant = {};
      if (variant) {
        if (typeof variant === 'object') {
          if (variant.toObject && typeof variant.toObject === 'function') {
            plainVariant = variant.toObject();
          } else if (variant.constructor && variant.constructor.name === 'Map') {
            plainVariant = Object.fromEntries(variant);
          } else {
            plainVariant = { ...variant };
          }
        }
      }

      const response = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, variant: plainVariant, quantity }),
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
      // ✅ Ensure variant is a plain object
      let plainVariant = {};
      if (variant) {
        if (typeof variant === 'object') {
          if (variant.toObject && typeof variant.toObject === 'function') {
            plainVariant = variant.toObject();
          } else if (variant.constructor && variant.constructor.name === 'Map') {
            plainVariant = Object.fromEntries(variant);
          } else {
            plainVariant = { ...variant };
          }
        }
      }

      const variantString = JSON.stringify(plainVariant);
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