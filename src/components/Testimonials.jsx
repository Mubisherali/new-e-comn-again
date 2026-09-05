"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Quote,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
} from "lucide-react";

// Demo data — replace with API data later
const testimonials = [
  {
    id: 1,
    name: "Ahmed Hassan",
    role: "Tech Enthusiast",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
    rating: 5,
    review:
      "Absolutely love my new laptop! The delivery was super fast and the packaging was premium. Nova never disappoints.",
    date: "2 days ago",
  },
  {
    id: 2,
    name: "Fatima Ali",
    role: "Fashion Blogger",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face",
    rating: 5,
    review:
      "I ordered a leather jacket and it exceeded my expectations. The quality is amazing and the fit is perfect. Will definitely shop again!",
    date: "1 week ago",
  },
  {
    id: 3,
    name: "Omar Khan",
    role: "Book Lover",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face",
    rating: 4,
    review:
      "Great selection of books at affordable prices. The packaging was careful and delivery was on time. Highly recommended!",
    date: "2 weeks ago",
  },
  {
    id: 4,
    name: "Sara Ahmed",
    role: "Home Decor Enthusiast",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
    rating: 5,
    review:
      "The plant pots I ordered are absolutely beautiful! They add such a nice touch to my living room. Fast shipping too.",
    date: "3 weeks ago",
  },
  {
    id: 5,
    name: "Usman Malik",
    role: "Gamer",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
    rating: 5,
    review:
      "Best gaming headset I've ever owned! The sound quality is incredible and the build feels premium. Worth every penny.",
    date: "1 month ago",
  },
];

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),

  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },

  exit: (direction) => ({
    x: direction < 0 ? 60 : -60,
    opacity: 0,
    transition: {
      duration: 0.25,
      ease: "easeIn",
    },
  }),
};

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  /*
   * Desktop: 3 testimonials
   * Mobile/tablet: CSS still shows 3 cards in the page group.
   * The section remains responsive because the cards stack on smaller screens.
   */
  const itemsPerView = 3;

  const totalPages = Math.ceil(testimonials.length / itemsPerView);

  const currentItems = testimonials.slice(
    currentIndex * itemsPerView,
    (currentIndex + 1) * itemsPerView
  );

  const nextSlide = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % totalPages);
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const goToSlide = (index) => {
    setDirection(index > currentIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  const renderStars = (rating) =>
    [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`w-3.5 h-3.5 ${
          index < rating
            ? "text-yellow-400 fill-yellow-400"
            : "text-gray-200 fill-gray-200"
        }`}
      />
    ));

  return (
    <section className="relative overflow-hidden bg-gray-50/60 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24 lg:py-28">

        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mb-12 sm:mb-14"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-7 h-px bg-[#4F39F6]" />

            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4F39F6]">
              Customer Stories
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] leading-tight font-light tracking-tight text-gray-950">
                Loved by{" "}
                <span className="font-semibold text-[#4F39F6]">
                  shoppers.
                </span>
              </h2>

              <p className="mt-3 text-sm sm:text-base text-gray-500 leading-relaxed max-w-xl">
                See why thousands of customers choose NOVA for quality
                products and a better shopping experience.
              </p>
            </div>

            {/* Rating summary */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, index) => (
                  <Star
                    key={index}
                    className="w-4 h-4 text-yellow-400 fill-yellow-400"
                  />
                ))}
              </div>

              <div className="h-5 w-px bg-gray-200" />

              <div>
                <p className="text-sm font-semibold text-gray-900">
                  4.9 / 5
                </p>
                <p className="text-[10px] text-gray-400">
                  Customer rating
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ================= TESTIMONIALS ================= */}
        <div className="relative">
          <AnimatePresence
            initial={false}
            custom={direction}
            mode="wait"
          >
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {currentItems.map((testimonial, index) => (
                <motion.article
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.08,
                  }}
                  className="group relative bg-white rounded-[1.5rem] border border-gray-100 p-6 sm:p-7 shadow-sm hover:shadow-lg hover:border-gray-200 transition-all duration-300"
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-10 h-10 rounded-xl bg-[#4F39F6]/8 flex items-center justify-center">
                      <Quote
                        className="w-5 h-5 text-[#4F39F6]"
                        strokeWidth={1.8}
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      {renderStars(testimonial.rating)}
                    </div>
                  </div>

                  {/* Review */}
                  <p className="text-[14px] sm:text-[15px] text-gray-600 leading-7 min-h-[126px]">
                    “{testimonial.review}”
                  </p>

                  {/* User */}
                  <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-3">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {testimonial.name}
                        </p>

                        <BadgeCheck
                          className="w-3.5 h-3.5 text-[#4F39F6] shrink-0"
                          fill="currentColor"
                          strokeWidth={1.5}
                        />
                      </div>

                      <p className="text-xs text-gray-400 truncate">
                        {testimonial.role}
                      </p>
                    </div>

                    <span className="text-[10px] text-gray-400 whitespace-nowrap">
                      {testimonial.date}
                    </span>
                  </div>

                  {/* Bottom accent */}
                  <div className="absolute left-6 right-6 bottom-0 h-px bg-transparent group-hover:bg-[#4F39F6]/30 transition-colors duration-300" />
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* ================= NAVIGATION ================= */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-9">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous testimonials"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#4F39F6] hover:border-[#4F39F6]/30 hover:shadow-sm transition-all duration-200"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {[...Array(totalPages)].map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to testimonial page ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? "w-7 bg-[#4F39F6]"
                        : "w-1.5 bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next testimonials"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#4F39F6] hover:border-[#4F39F6]/30 hover:shadow-sm transition-all duration-200"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* ================= BOTTOM TRUST ================= */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 sm:mt-14 flex flex-col sm:flex-row items-center justify-center gap-3 text-center"
        >
          <div className="flex items-center justify-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#4F39F6]/8 flex items-center justify-center">
              <BadgeCheck
                className="w-4 h-4 text-[#4F39F6]"
                strokeWidth={1.8}
              />
            </div>

            <span className="text-xs sm:text-sm font-medium text-gray-600">
              Trusted customer experiences
            </span>
          </div>

          <span className="hidden sm:block w-1 h-1 rounded-full bg-gray-300" />

          <span className="text-xs sm:text-sm text-gray-400">
            {testimonials.length}+ verified reviews
          </span>
        </motion.div>
      </div>
    </section>
  );
}