"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle,
  ArrowUpRight,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";
import { FaFacebook } from "react-icons/fa";
import { BsInstagram, BsTwitter, BsYoutube } from "react-icons/bs";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();

    if (!email) return;

    setLoading(true);

    // Simulate API call — replace with actual API later
    setTimeout(() => {
      setSubscribed(true);
      setLoading(false);
      setEmail("");

      setTimeout(() => {
        setSubscribed(false);
      }, 3000);
    }, 1500);
  };

  return (
    <footer className="relative overflow-hidden bg-[#0b0b10] text-gray-300">

      {/* =====================================================
          BACKGROUND IMAGE
      ====================================================== */}

      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.20]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1619134778706-7015533a6150?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D?w=1800&h=1200&fit=crop')",
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#0b0b10]/90" />

      {/* Subtle purple glow */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-[#4F39F6]/10 blur-[120px] pointer-events-none" />

      {/* Everything above background */}
      <div className="relative z-10">

        {/* =====================================================
            NEWSLETTER
        ====================================================== */}

        <div className="border-b border-white/[0.07]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-14">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">

              {/* Heading */}
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5 mb-4">
                  <span className="w-7 h-px bg-[#4F39F6]" />

                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8174ff]">
                    Stay in the loop
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-light tracking-tight text-white">
                  Get the latest from{" "}
                  <span className="font-semibold text-[#8174ff]">
                    NOVA.
                  </span>
                </h3>

                <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                  New arrivals, exclusive offers and product updates —
                  delivered straight to your inbox.
                </p>
              </div>

              {/* Newsletter Form */}
              <form
                onSubmit={handleSubscribe}
                className="w-full lg:w-auto"
              >
                <div className="flex flex-col sm:flex-row gap-2">

                  <div className="relative flex-1 sm:w-[320px]">
                    <Mail
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email address"
                      required
                      className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/[0.06] border border-white/[0.10] text-sm text-white placeholder:text-gray-600 outline-none focus:border-[#4F39F6]/70 focus:bg-white/[0.08] transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || subscribed}
                    className="h-12 px-5 rounded-xl bg-[#4F39F6] hover:bg-[#432ee0] text-white text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Subscribing...
                      </>
                    ) : subscribed ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Subscribed
                      </>
                    ) : (
                      <>
                        Subscribe
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                </div>
              </form>
            </div>
          </div>
        </div>

        {/* =====================================================
            MAIN FOOTER
        ====================================================== */}

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16">

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">

            {/* ================= BRAND ================= */}

            <div className="sm:col-span-2 lg:col-span-5">

              <Link
                href="/"
                className="inline-flex items-center group"
              >
                <img
                  src="/logo.png"
                  alt="NOVA"
                  className="h-16 sm:h-[72px] w-auto object-contain"
                />
              </Link>

              <p className="mt-4 text-sm text-gray-500 leading-7 max-w-md">
                Premium products, carefully selected and delivered
                with care. NOVA makes everyday shopping simple,
                reliable and enjoyable.
              </p>

              {/* Socials */}
              <div className="flex items-center gap-2.5 mt-6">

                <a
                  href="#"
                  aria-label="Facebook"
                  className="w-10 h-10 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#4F39F6] hover:border-[#4F39F6] transition-all duration-200"
                >
                  <FaFacebook className="w-4 h-4" />
                </a>

                <a
                  href="#"
                  aria-label="Twitter"
                  className="w-10 h-10 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#4F39F6] hover:border-[#4F39F6] transition-all duration-200"
                >
                  <BsTwitter className="w-4 h-4" />
                </a>

                <a
                  href="#"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#4F39F6] hover:border-[#4F39F6] transition-all duration-200"
                >
                  <BsInstagram className="w-4 h-4" />
                </a>

                <a
                  href="#"
                  aria-label="YouTube"
                  className="w-10 h-10 rounded-xl border border-white/[0.08] bg-white/[0.03] flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#4F39F6] hover:border-[#4F39F6] transition-all duration-200"
                >
                  <BsYoutube className="w-4 h-4" />
                </a>

              </div>
            </div>

            {/* ================= SHOP ================= */}

            <div className="lg:col-span-2">

              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-5">
                Shop
              </h4>

              <ul className="space-y-3.5">

                <li>
                  <Link
                    href="/shop"
                    className="group inline-flex items-center gap-1 text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    All Products
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>

                <li>
                  <Link
                    href="/shop?category=Electronics"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Electronics
                  </Link>
                </li>

                <li>
                  <Link
                    href="/shop?category=Fashion"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Fashion
                  </Link>
                </li>

                <li>
                  <Link
                    href="/shop?category=Books"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Books
                  </Link>
                </li>

              </ul>
            </div>

            {/* ================= SUPPORT ================= */}

            <div className="lg:col-span-2">

              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-5">
                Support
              </h4>

              <ul className="space-y-3.5">

                <li>
                  <Link
                    href="/contact"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>

                <li>
                  <Link
                    href="#"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    FAQ
                  </Link>
                </li>

                <li>
                  <Link
                    href="/return-policy"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Returns Policy
                  </Link>
                </li>

                <li>
                  <Link
                    href="/privacy-policy"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>

              </ul>
            </div>

            {/* ================= CONTACT ================= */}

            <div className="lg:col-span-3">

              <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white mb-5">
                Contact
              </h4>

              <ul className="space-y-4">

                <li className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#8174ff]" />
                  </div>

                  <span className="text-sm text-gray-500 leading-6">
                    123 Nova Street,
                    <br />
                    Lahore, Pakistan
                  </span>
                </li>

                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#8174ff]" />
                  </div>

                  <a
                    href="tel:+1234567890"
                    className="text-sm text-gray-500 hover:text-white transition-colors"
                  >
                    +12 345 6789 0
                  </a>
                </li>

                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#8174ff]" />
                  </div>

                  <a
                    href="mailto:support@nova.com"
                    className="text-sm text-gray-500 hover:text-white transition-colors break-all"
                  >
                    support@nova.com
                  </a>
                </li>

              </ul>
            </div>
          </div>

          {/* =====================================================
              SERVICE BENEFITS
          ====================================================== */}

          <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 border-y border-white/[0.07]">

            <div className="flex items-center gap-3 py-5 sm:px-5 sm:border-r border-white/[0.07]">
              <div className="w-9 h-9 rounded-lg bg-[#4F39F6]/10 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#8174ff]" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Fast Delivery
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Quick & reliable shipping
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-5 sm:px-5 sm:border-r border-white/[0.07]">
              <div className="w-9 h-9 rounded-lg bg-[#4F39F6]/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#8174ff]" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Secure Shopping
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Safe & protected checkout
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 py-5 sm:px-5">
              <div className="w-9 h-9 rounded-lg bg-[#4F39F6]/10 flex items-center justify-center shrink-0">
                <RotateCcw className="w-4 h-4 text-[#8174ff]" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Easy Returns
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Simple & hassle-free
                </p>
              </div>
            </div>

          </div>

          {/* =====================================================
              BOTTOM BAR
          ====================================================== */}

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4">

            <p className="text-[11px] text-gray-600 text-center sm:text-left">
              © {new Date().getFullYear()} NOVA. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">

              <Link
                href="/privacy-policy"
                className="text-[11px] text-gray-600 hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>

              <Link
                href="#"
                className="text-[11px] text-gray-600 hover:text-white transition-colors"
              >
                Terms of Service
              </Link>

              <Link
                href="#"
                className="text-[11px] text-gray-600 hover:text-white transition-colors"
              >
                Cookie Policy
              </Link>

            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}