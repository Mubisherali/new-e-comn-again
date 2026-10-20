"use client";

import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import Footer from "@/components/Footer";
import { Suspense } from "react";

export default function RootLayout({ children }) {
  const pathname = usePathname();

  // ✅ Check if current page is login or signup
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <CartProvider>
            {/* ✅ Hide Navbar on auth pages */}
            <Suspense
              fallback={
                <div className="h-[4.5rem] border-b border-gray-100 bg-white" />
              }
            >
              {!isAuthPage && <Navbar />}
            </Suspense>

            <main>{children}</main>
            {/* ✅ Hide Footer on auth pages */}
            {!isAuthPage && <Footer />}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
