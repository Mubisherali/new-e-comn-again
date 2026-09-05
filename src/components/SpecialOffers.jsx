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
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        });

        return;
      }

      const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
      );

      const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
      );

      const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
      );

      const seconds = Math.floor(
        (difference / 1000) % 60
      );

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
      });
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("SUMMER50");

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to copy coupon:", error);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-[#4F39F6] text-white">
        {/* =====================================================
            BACKGROUND DECORATION
        ===================================================== */}

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-white/10 blur-3xl" />

          <div className="absolute -bottom-40 -left-32 w-[450px] h-[450px] rounded-full bg-black/10 blur-3xl" />

          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.7) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
        </div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 xl:p-12">
          {/* =====================================================
              TOP LABEL
          ===================================================== */}

          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm">
              <Flame className="w-4 h-4 text-white" />

              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em]">
                Limited Time Offer
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2 text-white/60 text-xs">
              <Zap className="w-3.5 h-3.5" />
              Limited stock available
            </div>
          </div>

          {/* =====================================================
              MAIN CONTENT
          ===================================================== */}

          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-center">
            {/* LEFT */}
            <div>
              <p className="text-sm font-medium text-white/70 mb-3">
                Summer Sale is live
              </p>

              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight leading-[0.95]">
                Up to
                <br />

                <span className="font-bold">
                  50% OFF
                </span>
              </h2>

              <p className="mt-5 max-w-xl text-sm sm:text-base text-white/75 leading-relaxed">
                Upgrade your everyday essentials with exclusive
                deals on electronics, accessories and more.
                Don't wait — these prices won't last forever.
              </p>

              {/* COUPON */}
              <div className="mt-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50 mb-2">
                  Your exclusive coupon
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white text-[#4F39F6] shadow-lg">
                    <Tag className="w-4 h-4" />

                    <span className="font-mono font-bold tracking-wider text-sm">
                      SUMMER50
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white text-xs font-medium hover:bg-white/15 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy code
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-7">
                <Link
                  href="/shop?sort=price-low"
                  className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-[#4F39F6] text-sm font-semibold shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all duration-200"
                >
                  Shop the sale

                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {/* RIGHT - COUNTDOWN */}
            <div className="lg:pl-4">
              <div className="rounded-2xl sm:rounded-3xl bg-white/10 border border-white/15 backdrop-blur-sm p-5 sm:p-7">
                <div className="flex items-center gap-2 mb-5">
                  <Clock3 className="w-4 h-4 text-white/70" />

                  <span className="text-xs font-medium text-white/70">
                    Offer ends in
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {[
                    {
                      value: timeLeft.days,
                      label: "Days",
                    },
                    {
                      value: timeLeft.hours,
                      label: "Hours",
                    },
                    {
                      value: timeLeft.minutes,
                      label: "Min",
                    },
                    {
                      value: timeLeft.seconds,
                      label: "Sec",
                    },
                  ].map((item, index) => (
                    <div
                      key={item.label}
                      className="relative"
                    >
                      <div className="rounded-xl bg-white px-2 py-4 sm:py-5 text-center">
                        <span className="block text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-gray-900">
                          {String(item.value).padStart(2, "0")}
                        </span>

                        <span className="block mt-1 text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-400">
                          {item.label}
                        </span>
                      </div>

                      {index < 3 && (
                        <span className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 text-white/50 font-bold">
                          :
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Progress */}
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-white/50 uppercase tracking-wider">
                      Sale availability
                    </span>

                    <span className="text-[10px] text-white/70 font-medium">
                      Limited
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div className="h-full w-[74%] rounded-full bg-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* =====================================================
              BOTTOM BENEFITS
          ===================================================== */}

          <div className="mt-9 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Limited offer
                </p>

                <p className="text-[10px] text-white/50">
                  Available for a short time
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Extra savings
                </p>

                <p className="text-[10px] text-white/50">
                  Use code SUMMER50
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Check className="w-4 h-4" />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Easy shopping
                </p>

                <p className="text-[10px] text-white/50">
                  Find your favorites quickly
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}