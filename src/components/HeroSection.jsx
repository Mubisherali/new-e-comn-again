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
  }),

  center: {
    x: 0,
  },

  exit: (direction) => ({
    x: direction > 0 ? '-100%' : '100%',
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

  const productId =
    heroProduct?._id || heroProduct?.id;

  const productImage =
    heroProduct?.thumbnail ||
    heroProduct?.images?.[0] ||
    null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 sm:pt-10 lg:10">

      {/* =====================================================
          HERO BANNER
      ====================================================== */}

      <div className="relative overflow-hidden rounded-[24px] bg-[#f5f5f7] sm:rounded-[28px]">

        {/* Background decorations */}

        <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 rounded-full bg-indigo-100/80 blur-3xl sm:h-96 sm:w-96" />

        <div className="pointer-events-none absolute -bottom-40 left-0 h-72 w-72 rounded-full bg-purple-100/50 blur-3xl sm:h-96 sm:w-96" />


        {/* =================================================
            SLIDE VIEWPORT
        ================================================== */}

        <div
          className="
            relative
            min-h-[720px]
            overflow-hidden
            sm:min-h-[680px]
            lg:min-h-[430px]
          "
        >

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
                  stiffness: 260,
                  damping: 30,
                },
              }}
              className="
                absolute
                inset-0
                grid
                grid-rows-[auto_1fr]
                lg:grid-cols-2
                lg:grid-rows-1
              "
            >

              {/* =================================================
                  LEFT CONTENT
              ================================================== */}

              <div
                className="
                  relative
                  z-10
                  px-7
                  pt-12
                  pb-5
                  sm:px-10
                  sm:pt-14
                  lg:flex
                  lg:items-center
                  lg:px-14
                  lg:py-10
                  xl:px-16
                "
              >

                <div className="w-full">

                  {/* Eyebrow */}

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.12,
                      duration: 0.35,
                    }}
                    className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-600 sm:text-xs"
                  >
                    <span className="h-2 w-2 rounded-full bg-indigo-600" />

                    {slide.eyebrow}
                  </motion.div>


                  {/* Heading */}

                  <motion.h1
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.17,
                      duration: 0.4,
                    }}
                    className="
                      max-w-xl
                      text-[34px]
                      font-bold
                      leading-[1.05]
                      tracking-[-0.045em]
                      text-gray-900
                      sm:text-5xl
                      lg:text-5xl
                      
                    "
                  >
                    {slide.title}

                    <br />

                    <span className="text-indigo-600">
                      {slide.highlight}
                    </span>
                  </motion.h1>


                  {/* Description */}

                  <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.23,
                      duration: 0.4,
                    }}
                    className="
                      mt-4
                      max-w-md
                      text-sm
                      leading-6
                      text-gray-500
                      sm:mt-5
                      sm:text-base
                    "
                  >
                    {slide.description}
                  </motion.p>


                  {/* CTA */}

                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.3,
                      duration: 0.4,
                    }}
                    className="mt-6 flex flex-wrap items-center gap-5"
                  >

                    <Link
                      href={
                        slide.category
                          ? `/shop?category=${encodeURIComponent(
                              slide.category
                            )}`
                          : '/shop'
                      }
                      className="
                        inline-flex
                        h-11
                        items-center
                        gap-3
                        rounded-lg
                        bg-indigo-600
                        px-5
                        text-sm
                        font-semibold
                        text-white
                        shadow-lg
                        shadow-indigo-200
                        transition-all
                        duration-200
                        hover:-translate-y-0.5
                        hover:bg-indigo-700
                        hover:shadow-xl
                        sm:h-12
                        sm:px-6
                      "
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
                      delay: 0.4,
                      duration: 0.4,
                    }}
                    className="
                      mt-7
                      flex
                      max-w-md
                      border-t
                      border-gray-200
                      pt-3
                      sm:mt-9
                      sm:pt-4
                    "
                  >

                    <div className="flex-1">
                      <p className="text-[10px] font-semibold text-gray-800 sm:text-xs">
                        Fast delivery
                      </p>

                      <p className="mt-1 text-[9px] text-gray-400 sm:text-[10px]">
                        Quick & reliable
                      </p>
                    </div>


                    <div className="flex-1 border-l border-gray-200 pl-3 sm:pl-4">
                      <p className="text-[10px] font-semibold text-gray-800 sm:text-xs">
                        Secure checkout
                      </p>

                      <p className="mt-1 text-[9px] text-gray-400 sm:text-[10px]">
                        Safe shopping
                      </p>
                    </div>


                    <div className="flex-1 border-l border-gray-200 pl-3 sm:pl-4">
                      <p className="text-[10px] font-semibold text-gray-800 sm:text-xs">
                        Quality products
                      </p>

                      <p className="mt-1 text-[9px] text-gray-400 sm:text-[10px]">
                        Carefully selected
                      </p>
                    </div>

                  </motion.div>

                </div>

              </div>


              {/* =================================================
                  RIGHT PRODUCT AREA
              ================================================== */}

              <div
                className="
                  relative
                  flex
                  min-h-[300px]
                  items-center
                  justify-center
                  px-5
                  pb-14
                  sm:min-h-[330px]
                  sm:px-8
                  lg:min-h-0
                  lg:px-10
                  lg:pb-0
                "
              >

                {/* Product circle */}

                <div
                  className="
                    absolute
                    h-[225px]
                    w-[225px]
                    rounded-full
                    bg-white
                    shadow-sm
                    sm:h-[300px]
                    sm:w-[300px]
                    lg:h-[330px]
                    lg:w-[330px]
                  "
                />


                {/* Product ring */}

                <div
                  className="
                    absolute
                    h-[260px]
                    w-[260px]
                    rounded-full
                    border
                    border-indigo-100
                    sm:h-[335px]
                    sm:w-[335px]
                    lg:h-[370px]
                    lg:w-[370px]
                  "
                />


                {/* =================================================
                    PRODUCT IMAGE

                    IMPORTANT:
                    NO individual animation here.
                ================================================== */}

                {productImage ? (

                  <img
                    src={productImage}
                    alt={heroProduct.name}
                    className="
                      relative
                      z-10
                      h-[200px]
                      w-[200px]
                      object-contain
                      drop-shadow-2xl
                      sm:h-[270px]
                      sm:w-[270px]
                      lg:h-[300px]
                      lg:w-[300px]
                    "
                  />

                ) : (

                  <div
                    className="
                      relative
                      z-10
                      flex
                      h-[200px]
                      w-[200px]
                      items-center
                      justify-center
                      rounded-full
                      bg-white
                      text-6xl
                      shadow-xl
                      sm:h-[270px]
                      sm:w-[270px]
                      sm:text-7xl
                    "
                  >
                    💻
                  </div>

                )}


                {/* =================================================
                    PRODUCT INFO
                ================================================== */}

                {heroProduct && (

                  <Link
                    href={`/product/${productId}`}
                    className="
                      absolute
                      bottom-6
                      right-4
                      z-20
                      min-w-[145px]
                      rounded-xl
                      border
                      border-white
                      bg-white/95
                      px-3
                      py-2.5
                      shadow-xl
                      backdrop-blur-md
                      transition-transform
                      hover:-translate-y-1
                      sm:bottom-8
                      sm:right-8
                      sm:min-w-[165px]
                      sm:px-4
                      sm:py-3
                      lg:bottom-10
                      lg:right-10
                    "
                  >

                    <p className="text-[8px] font-semibold uppercase tracking-[0.15em] text-indigo-600 sm:text-[9px]">
                      Featured
                    </p>

                    <p className="mt-1 max-w-[150px] truncate text-xs font-semibold text-gray-900 sm:text-sm">
                      {heroProduct.name}
                    </p>

                    <p className="mt-1 text-sm font-bold text-indigo-600">
                      ${(heroProduct.price || 0).toFixed(2)}
                    </p>

                  </Link>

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
            className="
              absolute
              left-2
              top-1/2
              z-40
              flex
              h-9
              w-9
              -translate-y-1/2
              items-center
              justify-center
              rounded-full
              bg-white/90
              text-gray-700
              shadow-md
              backdrop-blur
              transition-all
              hover:bg-white
              hover:text-indigo-600
              sm:left-4
              sm:h-10
              sm:w-10
            "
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
            className="
              absolute
              right-2
              top-1/2
              z-40
              flex
              h-9
              w-9
              -translate-y-1/2
              items-center
              justify-center
              rounded-full
              bg-white/90
              text-gray-700
              shadow-md
              backdrop-blur
              transition-all
              hover:bg-white
              hover:text-indigo-600
              sm:right-4
              sm:h-10
              sm:w-10
            "
          >
            <ChevronRight size={18} />
          </button>


          {/* =================================================
              DOTS
          ================================================== */}

          <div className="absolute bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 sm:bottom-5">

            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`
                  h-1.5
                  rounded-full
                  transition-all
                  duration-300
                  ${
                    index === currentSlide
                      ? 'w-7 bg-indigo-600'
                      : 'w-1.5 bg-gray-300 hover:bg-gray-400'
                  }
                `}
              />
            ))}

          </div>

        </div>

      </div>


      {/* =====================================================
          FEATURED PRODUCTS
      ====================================================== */}

      {products.length > 0 && (

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

          {products.slice(0, 3).map((product) => {

            const id =
              product._id || product.id;

            const thumbnail =
              product.thumbnail ||
              product.images?.[0] ||
              null;

            const price =
              product.price || 0;

            return (

              <Link
                key={id}
                href={`/product/${id}`}
                className="
                  group
                  flex
                  items-center
                  gap-4
                  rounded-2xl
                  border
                  border-gray-100
                  bg-white
                  p-4
                  shadow-[0_8px_30px_rgba(0,0,0,0.04)]
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)]
                "
              >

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