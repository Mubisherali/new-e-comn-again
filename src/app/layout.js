"use client";

import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import Footer from "@/components/Footer";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  
  // ✅ Check if current page is login or signup
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  return (
    <html lang="en">
      <body >
        <SessionProvider>
          <CartProvider>
            {/* ✅ Hide Navbar on auth pages */}
            
            {!isAuthPage && <Navbar />}
            <main>{children}</main>
            {/* ✅ Hide Footer on auth pages */}
            {!isAuthPage && <Footer />}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}