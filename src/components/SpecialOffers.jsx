'use client';

import Link from "next/link";
import { useState, useEffect } from "react";
import { 
  Flame, 
  Copy, 
  Check, 
  Clock, 
  ArrowRight,
  Tag,
  Zap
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

    const interval = setInterval(() => {
      const now = new Date();
      const difference = targetTime - now;

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / (1000 * 60)) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText("SUMMER50");
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16">
      <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-500">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-[0.04]">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-purple-600 rounded-full blur-3xl"></div>
        </div>

        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(79,70,229,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(79,70,229,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="grid lg:grid-cols-5 gap-6 items-center">
            {/* Left - Icon & Label */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Flame className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
                    Limited Offer
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    Summer Sale
                  </p>
                </div>
              </div>
            </div>

            {/* Middle - Content */}
            <div className="lg:col-span-2">
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">
                Up to <span className="text-indigo-600">50% OFF</span> on Electronics
              </h3>
              <p className="text-sm text-gray-500 mt-1 max-w-md">
                Exclusive deals on laptops, headphones, and accessories. Hurry, limited stock!
              </p>
              <div className="flex items-center gap-3 mt-2">
                <Tag className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-400">Use code:</span>
                <code className="px-3 py-1 text-xs font-mono font-semibold text-indigo-600 bg-indigo-50/50 rounded-lg border border-indigo-100 select-all">
                  SUMMER50
                </code>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-indigo-600 transition-colors group"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-500" />
                      <span className="text-green-500">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 group-hover:text-indigo-600 transition-colors" />
                      <span className="group-hover:text-indigo-600 transition-colors">Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right - Countdown & CTA */}
            <div className="lg:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-end gap-4">
              {/* Countdown */}
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                {timeLeft.days > 0 && (
                  <>
                    <div className="text-center">
                      <span className="block text-lg font-bold text-gray-900 leading-none">
                        {String(timeLeft.days).padStart(2, "0")}
                      </span>
                      <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">
                        Days
                      </span>
                    </div>
                    <span className="text-gray-300 font-light">:</span>
                  </>
                )}
                <div className="text-center">
                  <span className="block text-lg font-bold text-gray-900 leading-none">
                    {String(timeLeft.hours).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">
                    Hrs
                  </span>
                </div>
                <span className="text-gray-300 font-light">:</span>
                <div className="text-center">
                  <span className="block text-lg font-bold text-gray-900 leading-none">
                    {String(timeLeft.minutes).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">
                    Min
                  </span>
                </div>
                <span className="text-gray-300 font-light">:</span>
                <div className="text-center">
                  <span className="block text-lg font-bold text-gray-900 leading-none">
                    {String(timeLeft.seconds).padStart(2, "0")}
                  </span>
                  <span className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">
                    Sec
                  </span>
                </div>
              </div>

              {/* CTA */}
              <Link
                href="/shop?sort=price-low"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all duration-200 hover:shadow-md hover:shadow-indigo-600/20 group whitespace-nowrap"
              >
                Shop Now
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Zap className="w-3.5 h-3.5 text-yellow-500" />
              <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                Offer ends soon
              </span>
              <div className="h-1 w-32 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full w-3/4 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse"></div>
              </div>
            </div>
            <span className="text-[10px] font-medium text-gray-400">
              Limited stock available
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}