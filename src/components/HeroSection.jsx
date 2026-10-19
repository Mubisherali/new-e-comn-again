'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    id: 1,
    eyebrow: 'Latest Technology',
    title: 'Technology for',
    highlight: 'your convenience.',
    description: 'Discover the latest electronics, smart devices and everyday essentials designed to make your life easier.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=2500&auto=format&fit=crop',
  },
  {
    id: 2,
    eyebrow: 'Smart Devices',
    title: 'Upgrade your',
    highlight: 'everyday life.',
    description: 'From powerful laptops to smart accessories, find technology that fits the way you live.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=2500&auto=format&fit=crop',
  },
  {
    id: 3,
    eyebrow: 'NOVA Essentials',
    title: 'Everything you need,',
    highlight: 'all in one place.',
    description: 'Explore carefully selected products with a simple and effortless shopping experience.',
    category: '',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2500&auto=format&fit=crop',
  },
];

export default function HeroSection({ products = [] }) {
  const [[currentSlide, direction], setSlide] = useState([0, 0]);

  const nextSlide = () => {
    setSlide(([prev]) => [(prev + 1) % slides.length, 1]);
  };

  const previousSlide = () => {
    setSlide(([prev]) => [
      (prev - 1 + slides.length) % slides.length,
      -1,
    ]);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  return (
    <section className="w-full relative">
      
      {/* =====================================================
          FULL-BLEED HERO BANNER
      ====================================================== */}
      <div className="relative w-full h-[65vh] min-h-[500px] max-h-[700px] overflow-hidden bg-black">
        
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />

        {/* Content Container */}
        <div className="relative z-20 mx-auto w-full max-w-[1200px] px-6 lg:px-10 h-full flex flex-col justify-center">
          
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="max-w-xl text-white"
            >
              {/* Eyebrow - Smaller */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] backdrop-blur-md">
                {slide.eyebrow}
              </div>

              {/* Title - Much Smaller */}
              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
                {slide.title}
                <br />
                <span className="text-indigo-400 drop-shadow-md">
                  {slide.highlight}
                </span>
              </h1>

              {/* Description - Smaller */}
              <p className="mt-4 max-w-md text-sm leading-6 text-gray-300 sm:text-base">
                {slide.description}
              </p>

              {/* CTA - Compact */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={
                    slide.category
                      ? `/shop?category=${encodeURIComponent(slide.category)}`
                      : '/shop'
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-500"
                >
                  Shop Now
                  <ArrowRight size={16} />
                </Link>

                <Link
                  href="/shop"
                  className="group inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur-md transition-all duration-300 hover:border-white hover:bg-white/20"
                >
                  Explore all
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* NAVIGATION ARROWS - Smaller */}
        <button
          type="button"
          onClick={previousSlide}
          className="absolute left-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition-all hover:bg-black/60 hover:scale-110 sm:left-6"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md transition-all hover:bg-black/60 hover:scale-110 sm:right-6"
        >
          <ChevronRight size={20} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 lg:left-10 lg:translate-x-0">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setSlide([index, index > currentSlide ? 1 : -1])}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentSlide ? 'w-8 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* =====================================================
          3 FEATURED PRODUCTS BELOW HERO - Overlapping
      ====================================================== */}
      {products.length > 0 && (
        <div className="relative z-30 mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 -mt-12 pb-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {products.slice(0, 3).map((product) => {
              const id = product._id || product.id;
              const thumbnail = product.thumbnail || product.images?.[0] || null;
              const price = product.price || 0;

              return (
                <Link
                  key={id}
                  href={`/product/${id}`}
                  className="group flex items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_40px_rgba(0,0,0,0.12)]"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50 relative">
                    {thumbnail ? (
                      <Image
                        src={thumbnail}
                        alt={product.name}
                        width={64}
                        height={64}
                        className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <span className="text-2xl">📦</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-gray-400">
                      Featured product
                    </p>
                    <h3 className="mt-0.5 truncate text-sm font-semibold text-gray-800 transition-colors group-hover:text-indigo-600">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-sm font-bold text-indigo-600">
                      ${price.toFixed(2)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}