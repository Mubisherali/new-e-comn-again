
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "next-auth/react";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { status } = useSession();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (status !== "authenticated") {
      setWishlist([]);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/wishlist");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load wishlist");
      }

      const ids = (data.products || [])
        .map((product) => String(product._id || product.id))
        .filter(Boolean);

      setWishlist([...new Set(ids)]);
    } catch (error) {
      console.error("Wishlist fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchWishlist();
    } else if (status === "unauthenticated") {
      setWishlist([]);
    }
  }, [status, fetchWishlist]);

  const toggleWishlist = useCallback(async (productId) => {
    if (status !== "authenticated") {
      return { success: false, reason: "unauthenticated" };
    }

    const id = String(productId);
    const exists = wishlist.includes(id);

    try {
      const response = await fetch(
        exists
          ? `/api/wishlist?productId=${encodeURIComponent(id)}`
          : "/api/wishlist",
        exists
          ? { method: "DELETE" }
          : {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productId: id }),
            }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Wishlist update failed");
      }

      setWishlist((current) =>
        exists
          ? current.filter((item) => item !== id)
          : current.includes(id)
            ? current
            : [...current, id]
      );

      return { success: true };
    } catch (error) {
      console.error("Wishlist update error:", error);
      return { success: false, reason: "error" };
    }
  }, [status, wishlist]);

  const isInWishlist = useCallback(
    (productId) => wishlist.includes(String(productId)),
    [wishlist]
  );

  const value = useMemo(
    () => ({
      wishlist,
      wishlistCount: wishlist.length,
      wishlistLoading: loading,
      toggleWishlist,
      isInWishlist,
      refreshWishlist: fetchWishlist,
    }),
    [wishlist, loading, toggleWishlist, isInWishlist, fetchWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}
