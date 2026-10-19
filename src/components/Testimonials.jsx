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
    x: direction > 0 ? 50 : -50,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
  exit: (direction) => ({
    x: direction < 0 ? 50 : -50,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeIn" },
  }),
};

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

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
        className={`w-4 h-4 ${
          index < rating
            ? "text-yellow-400 fill-yellow-400"
            : "text-gray-200 fill-gray-200"
        }`}
      />
    ));

  return (
    <section className="relative overflow-hidden bg-[#f8f8fa] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        
        {/* ================= HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16"
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="w-6 h-[2px] bg-indigo-600" />
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-600">
                Customer Stories
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl leading-tight font-light tracking-tight text-gray-900">
              Loved by <span className="font-semibold text-gray-900">shoppers.</span>
            </h2>

            <p className="mt-4 text-base text-gray-500 leading-relaxed max-w-xl">
              See why thousands of customers choose NOVA for quality
              products and a better shopping experience.
            </p>
          </div>

          {/* Rating summary */}
          <div className="flex items-center gap-4 shrink-0 bg-white px-5 py-3 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, index) => (
                <Star key={index} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              ))}
            </div>
            <div className="h-6 w-px bg-gray-200" />
            <div>
              <p className="text-sm font-bold text-gray-900">4.9 / 5</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Customer rating</p>
            </div>
          </div>
        </motion.div>

        {/* ================= TESTIMONIALS ================= */}
        <div className="relative">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {currentItems.map((testimonial) => (
                <article
                  key={testimonial.id}
                  className="group flex flex-col justify-between rounded-2xl bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)]"
                >
                  {/* Top row: Stars & Quote */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-1">
                      {renderStars(testimonial.rating)}
                    </div>
                    <Quote className="w-8 h-8 text-indigo-50" fill="currentColor" strokeWidth={1} />
                  </div>

                  {/* Review */}
                  <p className="text-[15px] sm:text-base italic text-gray-700 leading-relaxed mb-8 flex-1">
                    "{testimonial.review}"
                  </p>

                  {/* User Info */}
                  <div className="flex items-center gap-4 mt-auto">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-50"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {testimonial.name}
                        </p>
                        <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" strokeWidth={2.5} />
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* ================= NAVIGATION ================= */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-12">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous testimonials"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-900 shadow-sm border border-gray-100 transition-all hover:bg-gray-900 hover:text-white hover:scale-105"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                {[...Array(totalPages)].map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to page ${index + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? "w-8 bg-gray-900"
                        : "w-1.5 bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next testimonials"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-gray-900 shadow-sm border border-gray-100 transition-all hover:bg-gray-900 hover:text-white hover:scale-105"
              >
                <ChevronRight className="w-5 h-5" />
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
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4 text-center"
        >
          <div className="flex items-center justify-center gap-2">
            <BadgeCheck className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-semibold text-gray-900">
              Trusted customer experiences
            </span>
          </div>

          <span className="hidden sm:block w-1.5 h-1.5 rounded-full bg-gray-300" />

          <span className="text-sm text-gray-500">
            {testimonials.length}+ verified reviews
          </span>
        </motion.div>
      </div>
    </section>
  );
}