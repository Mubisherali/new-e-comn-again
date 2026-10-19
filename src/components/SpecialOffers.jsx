"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  Copy,
  Flame,
  Tag,
  Zap,
} from "lucide-react";

export default function SpecialOffers() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 24,
    minutes: 0,
    seconds: 0,
  });

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const targetTime = new Date();
    targetTime.setDate(targetTime.getDate() + 1);
    targetTime.setHours(0, 0, 0, 0);

    const updateCountdown = () => {
      const now = new Date();
      const difference = targetTime.getTime() - now.getTime();

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / (1000 * 60)) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("SUMMER50");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (error) {
      console.error("Failed to copy coupon:", error);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
      {/* 
        Changed to a deep, rich dark theme with glowing accents for a premium feel.
      */}
      <div className="relative overflow-hidden rounded-[32px] bg-gray-950 text-white shadow-2xl">
        
        {/* Ambient Glows (Apple/Nike style) */}
        <div className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-indigo-600/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-purple-600/20 blur-[120px]" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-14">
          
          {/* =====================================================
              TOP LABEL
          ===================================================== */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-md">
              <Flame className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/90">
                Limited Time Offer
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-white/50 text-xs font-medium">
              <Zap className="w-3.5 h-3.5" />
              While stocks last
            </div>
          </div>

          {/* =====================================================
              MAIN CONTENT
          ===================================================== */}
          <div className="grid lg:grid-cols-[1fr_0.8fr] gap-12 lg:gap-20 items-center">
            
            {/* LEFT: Text & CTA */}
            <div>
              <p className="text-sm font-semibold tracking-wide text-indigo-400 mb-4 uppercase">
                Summer Sale is live
              </p>

              <h2 className="text-5xl sm:text-6xl lg:text-7xl font-light tracking-tighter leading-[1.05]">
                Up to
                <br />
                <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
                  50% OFF
                </span>
              </h2>

              <p className="mt-6 max-w-md text-sm sm:text-base text-gray-400 leading-relaxed">
                Upgrade your everyday essentials with exclusive
                deals on electronics, accessories and more.
                Don't wait — these prices won't last forever.
              </p>

              {/* COUPON TICKET */}
              <div className="mt-8">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-3">
                  Use coupon code
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  
                  {/* Dashed Ticket Style */}
                  <div className="relative inline-flex items-center gap-3 px-5 py-3 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/10 backdrop-blur-sm">
                    <Tag className="w-4 h-4 text-indigo-400" />
                    <span className="font-mono text-lg font-bold tracking-[0.2em] text-white">
                      SUMMER50
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-semibold hover:bg-white/10 transition-colors backdrop-blur-md"
                  >
                    {copied ? (
                      <><Check className="w-4 h-4 text-emerald-400" /> Copied</>
                    ) : (
                      <><Copy className="w-4 h-4" /> Copy code</>
                    )}
                  </button>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-10">
                <Link
                  href="/shop?sort=price-low"
                  className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-white px-8 text-sm font-bold text-gray-950 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                >
                  Shop the sale
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* RIGHT: COUNTDOWN */}
            <div>
              <div className="rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Clock3 className="w-4 h-4 text-gray-400" />
                  <span className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                    Offer ends in
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { value: timeLeft.days, label: "Days" },
                    { value: timeLeft.hours, label: "Hours" },
                    { value: timeLeft.minutes, label: "Min" },
                    { value: timeLeft.seconds, label: "Sec" },
                  ].map((item, index) => (
                    <div key={item.label} className="relative">
                      {/* Cleaner, darker tiles */}
                      <div className="flex flex-col items-center justify-center rounded-xl bg-gray-900 border border-white/5 py-4 shadow-inner">
                        <span className="block text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tighter text-white">
                          {String(item.value).padStart(2, "0")}
                        </span>
                        <span className="block mt-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                          {item.label}
                        </span>
                      </div>

                      {index < 3 && (
                        <span className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 text-white/20 font-bold text-xl">
                          :
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Progress */}
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-2 text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-gray-500">Sale availability</span>
                    <span className="text-indigo-400">Limited</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-indigo-500 to-purple-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              BOTTOM BENEFITS
          ===================================================== */}
          <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-indigo-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Limited offer</p>
                <p className="text-xs text-gray-500 mt-0.5">Available for a short time</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-indigo-400">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Extra savings</p>
                <p className="text-xs text-gray-500 mt-0.5">Use code SUMMER50</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-indigo-400">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Easy shopping</p>
                <p className="text-xs text-gray-500 mt-0.5">Find your favorites quickly</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}