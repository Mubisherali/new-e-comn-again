'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';

const slides = [
  {
    eyebrow: 'Latest technology',
    title: 'Technology for',
    highlight: 'your convenience.',
    description:
      'Discover the latest electronics, smart devices and everyday essentials designed to make your life easier.',
    category: 'Electronics',
  },
  {
    eyebrow: 'Smart devices',
    title: 'Upgrade your',
    highlight: 'everyday life.',
    description:
      'From powerful laptops to smart accessories, find technology that fits the way you live.',
    category: 'Electronics',
  },
  {
    eyebrow: 'NOVA essentials',
    title: 'Everything you need,',
    highlight: 'all in one place.',
    description:
      'Explore carefully selected products with a simple and effortless shopping experience.',
    category: '',
  },
];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),

  center: {
    x: 0,
    opacity: 1,
  },

  exit: (direction) => ({
    x: direction > 0 ? '-100%' : '100%',
    opacity: 0,
  }),
};

export default function HeroSection({ products = [] }) {
  const [[currentSlide, direction], setSlide] = useState([0, 0]);

  const nextSlide = () => {
    setSlide(([prev]) => [
      (prev + 1) % slides.length,
      1,
    ]);
  };

  const previousSlide = () => {
    setSlide(([prev]) => [
      (prev - 1 + slides.length) % slides.length,
      -1,
    ]);
  };

  const goToSlide = (index) => {
    setSlide(([prev]) => [
      index,
      index > prev ? 1 : -1,
    ]);
  };

  // Auto slide
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentSlide];

  const heroProduct =
    products.length > 0
      ? products[currentSlide % products.length]
      : null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

      {/* =====================================================
          HERO BANNER
      ====================================================== */}

      <div className="relative overflow-hidden rounded-[28px] bg-[#f5f5f7]">

        {/* Background decorations */}

        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-100/80 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 left-10 h-96 w-96 rounded-full bg-purple-100/50 blur-3xl" />

        {/* =================================================
            SLIDE VIEWPORT
        ================================================== */}

        <div className="relative min-h-[500px] overflow-hidden sm:min-h-[470px] lg:min-h-[430px]">

          <AnimatePresence
            initial={false}
            custom={direction}
            mode="sync"
          >

            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: {
                  type: 'spring',
                  stiffness: 280,
                  damping: 30,
                },
                opacity: {
                  duration: 0.2,
                },
              }}
              className="absolute inset-0 grid items-center lg:grid-cols-2"
            >

              {/* =================================================
                  LEFT CONTENT
              ================================================== */}

              <div className="relative z-10 px-8 pt-12 sm:px-10 lg:px-14 lg:pt-0 xl:px-16">

                {/* Eyebrow */}

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.15,
                    duration: 0.4,
                  }}
                  className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600"
                >
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />

                  {slide.eyebrow}
                </motion.div>


                {/* Heading */}

                <motion.h1
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.2,
                    duration: 0.45,
                  }}
                  className="max-w-xl text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-gray-900 sm:text-5xl lg:text-6xl"
                >
                  {slide.title}

                  <br />

                  <span className="text-indigo-600">
                    {slide.highlight}
                  </span>
                </motion.h1>


                {/* Description */}

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.28,
                    duration: 0.45,
                  }}
                  className="mt-5 max-w-md text-sm leading-6 text-gray-500 sm:text-base"
                >
                  {slide.description}
                </motion.p>


                {/* CTA */}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.35,
                    duration: 0.45,
                  }}
                  className="mt-7 flex flex-wrap items-center gap-5"
                >

                  <Link
                    href={
                      slide.category
                        ? `/shop?category=${encodeURIComponent(
                            slide.category
                          )}`
                        : '/shop'
                    }
                    className="inline-flex h-12 items-center gap-3 rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl"
                  >
                    Shop Now

                    <ArrowRight size={17} />
                  </Link>


                  <Link
                    href="/shop"
                    className="group inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600"
                  >
                    Explore all

                    <span className="h-px w-5 bg-indigo-600 transition-all duration-200 group-hover:w-8" />
                  </Link>

                </motion.div>


                {/* Trust information */}

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    delay: 0.45,
                    duration: 0.5,
                  }}
                  className="mt-9 flex max-w-md border-t border-gray-200 pt-4"
                >

                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-800">
                      Fast delivery
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      Quick & reliable
                    </p>
                  </div>


                  <div className="flex-1 border-l border-gray-200 pl-4">
                    <p className="text-xs font-semibold text-gray-800">
                      Secure checkout
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      Safe shopping
                    </p>
                  </div>


                  <div className="flex-1 border-l border-gray-200 pl-4">
                    <p className="text-xs font-semibold text-gray-800">
                      Quality products
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      Carefully selected
                    </p>
                  </div>

                </motion.div>

              </div>


              {/* =================================================
                  RIGHT PRODUCT
              ================================================== */}

              <div className="relative flex min-h-[280px] items-center justify-center px-6 pb-12 lg:min-h-[430px] lg:px-10 lg:pb-0">

                {/* Circle */}

                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    ease: 'easeOut',
                  }}
                  className="absolute h-[250px] w-[250px] rounded-full bg-white shadow-sm sm:h-[330px] sm:w-[330px]"
                />

                {/* Ring */}

                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.05,
                  }}
                  className="absolute h-[290px] w-[290px] rounded-full border border-indigo-100 sm:h-[370px] sm:w-[370px]"
                />


                {/* Product */}

                {heroProduct?.thumbnail ||
                heroProduct?.images?.[0] ? (

                  <motion.img
                    key={
                      heroProduct.thumbnail ||
                      heroProduct.images?.[0]
                    }
                    initial={{
                      opacity: 0,
                      scale: 0.75,
                      x: 50,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: 0,
                    }}
                    transition={{
                      duration: 0.6,
                      delay: 0.15,
                      ease: 'easeOut',
                    }}
                    src={
                      heroProduct.thumbnail ||
                      heroProduct.images?.[0]
                    }
                    alt={heroProduct.name}
                    className="relative z-10 h-[230px] w-[230px] object-contain drop-shadow-2xl transition-transform duration-500 hover:scale-105 sm:h-[300px] sm:w-[300px]"
                  />

                ) : (

                  <motion.div
                    initial={{
                      opacity: 0,
                      scale: 0.7,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.5,
                    }}
                    className="relative z-10 flex h-[250px] w-[250px] items-center justify-center rounded-full bg-white text-7xl shadow-xl"
                  >
                    💻
                  </motion.div>

                )}


                {/* Product card */}

                {heroProduct && (

                  <motion.div
                    key={heroProduct._id || heroProduct.id}
                    initial={{
                      opacity: 0,
                      y: 20,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay: 0.35,
                      duration: 0.4,
                    }}
                    className="absolute bottom-8 right-4 z-20 min-w-[155px] rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-xl backdrop-blur-md sm:bottom-10 sm:right-10"
                  >

                    <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-indigo-600">
                      Featured
                    </p>

                    <p className="mt-1 max-w-[170px] truncate text-sm font-semibold text-gray-900">
                      {heroProduct.name}
                    </p>

                    <p className="mt-1 text-sm font-bold text-indigo-600">
                      ${(heroProduct.price || 0).toFixed(2)}
                    </p>

                  </motion.div>

                )}

              </div>

            </motion.div>

          </AnimatePresence>


          {/* =================================================
              LEFT ARROW
          ================================================== */}

          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md backdrop-blur transition-all hover:bg-white hover:text-indigo-600 sm:left-5"
          >
            <ChevronLeft size={18} />
          </button>


          {/* =================================================
              RIGHT ARROW
          ================================================== */}

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md backdrop-blur transition-all hover:bg-white hover:text-indigo-600 sm:right-5"
          >
            <ChevronRight size={18} />
          </button>


          {/* =================================================
              DOTS
          ================================================== */}

          <div className="absolute bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2">

            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'w-7 bg-indigo-600'
                    : 'w-1.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}

          </div>

        </div>

      </div>


      {/* =====================================================
          FEATURED PRODUCT CARDS
      ====================================================== */}

      {products.length > 0 && (

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {products.slice(0, 3).map((product) => {

            const productId =
              product._id || product.id;

            const thumbnail =
              product.thumbnail ||
              product.images?.[0] ||
              null;

            const price =
              product.price || 0;

            return (

              <Link
                key={productId}
                href={`/product/${productId}`}
                className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]"
              >

                {/* Product image */}

                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50">

                  {thumbnail ? (

                    <img
                      src={thumbnail}
                      alt={product.name}
                      className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-110"
                    />

                  ) : (

                    <span className="text-3xl">
                      📦
                    </span>

                  )}

                </div>


                {/* Product details */}

                <div className="min-w-0 flex-1">

                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-400">
                    Featured product
                  </p>

                  <h3 className="mt-1 truncate text-sm font-semibold text-gray-800 transition-colors group-hover:text-indigo-600">
                    {product.name}
                  </h3>

                  <p className="mt-1 text-base font-bold text-indigo-600">
                    ${price.toFixed(2)}
                  </p>

                  <p className="mt-2 text-[11px] font-medium text-gray-400 transition-colors group-hover:text-indigo-600">
                    View product →
                  </p>

                </div>

              </Link>

            );
          })}

        </div>

      )}

    </section>
  );
}