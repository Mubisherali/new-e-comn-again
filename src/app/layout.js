
"use client";

import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

import { Suspense } from "react";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  const isAuthPage =
    pathname === "/login" || pathname === "/signup";

  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <CartProvider>
            <WishlistProvider>
              <Suspense
                fallback={
                  <div className="h-[4.5rem] border-b border-gray-100 bg-white" />
                }
              >
                {!isAuthPage && <Navbar />}
              </Suspense>

              <main>{children}</main>

              {!isAuthPage && <Footer />}
            </WishlistProvider>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
