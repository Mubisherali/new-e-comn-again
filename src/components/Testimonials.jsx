'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';

// ✅ Demo data — replace with API data later
const testimonials = [
  {
    id: 1,
    name: 'Ahmed Hassan',
    role: 'Tech Enthusiast',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    review: 'Absolutely love my new laptop! The delivery was super fast and the packaging was premium. Nova never disappoints.',
    date: '2 days ago',
  },
  {
    id: 2,
    name: 'Fatima Ali',
    role: 'Fashion Blogger',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    review: 'I ordered a leather jacket and it exceeded my expectations. The quality is amazing and the fit is perfect. Will definitely shop again!',
    date: '1 week ago',
  },
  {
    id: 3,
    name: 'Omar Khan',
    role: 'Book Lover',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    rating: 4,
    review: 'Great selection of books at affordable prices. The packaging was careful and delivery was on time. Highly recommended!',
    date: '2 weeks ago',
  },
  {
    id: 4,
    name: 'Sara Ahmed',
    role: 'Home Decor Enthusiast',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    review: 'The plant pots I ordered are absolutely beautiful! They add such a nice touch to my living room. Fast shipping too.',
    date: '3 weeks ago',
  },
  {
    id: 5,
    name: 'Usman Malik',
    role: 'Gamer',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    review: 'Best gaming headset I\'ve ever owned! The sound quality is incredible and the build feels premium. Worth every penny.',
    date: '1 month ago',
  },
];

// Variants for animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
      duration: 0.4,
    },
  },
  exit: {
    opacity: 0,
    y: -30,
    scale: 0.95,
    transition: {
      duration: 0.3,
    },
  },
};

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
    scale: 0.9,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
      duration: 0.5,
    },
  },
  exit: (direction) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: 0.3,
    },
  }),
};

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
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

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'
        }`}
      />
    ));
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 overflow-hidden">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-3 mb-3">
          <span className="w-8 h-px bg-indigo-300"></span>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-600">
            ✦ Testimonials
          </span>
          <span className="w-8 h-px bg-indigo-300"></span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-gray-900">
          What Our <span className="font-semibold text-indigo-600">Customers</span> Say
        </h2>
        <p className="text-gray-400 text-sm mt-3 max-w-lg mx-auto">
          Real reviews from real people who love shopping with Nova
        </p>
      </motion.div>

      {/* Testimonials Grid with Animation */}
      <div className="relative">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {currentItems.map((testimonial) => (
              <motion.div
                key={testimonial.id}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-xl transition-shadow duration-300"
                whileHover={{
                  y: -4,
                  transition: { type: 'spring', stiffness: 300, damping: 25 },
                }}
              >
                {/* Quote Icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="mb-4"
                >
                  <Quote className="w-8 h-8 text-indigo-100 fill-indigo-50" />
                </motion.div>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-3">
                  {renderStars(testimonial.rating)}
                </div>

                {/* Review */}
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                  "{testimonial.review}"
                </p>

                {/* User Info */}
                <motion.div
                  className="mt-4 flex items-center gap-3 pt-4 border-t border-gray-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <motion.img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-10 h-10 rounded-full object-cover"
                    whileHover={{ scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      {testimonial.role}
                    </p>
                  </div>
                  <span className="text-[10px] text-gray-400 whitespace-nowrap">
                    {testimonial.date}
                  </span>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-3 mt-8"
          >
            <motion.button
              onClick={prevSlide}
              className="p-2 rounded-full border border-gray-200 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              aria-label="Previous testimonials"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft className="w-4 h-4" />
            </motion.button>

            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {[...Array(totalPages)].map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? 'w-6 bg-indigo-600'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to testimonial page ${index + 1}`}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  animate={index === currentIndex ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.4 }}
                />
              ))}
            </div>

            <motion.button
              onClick={nextSlide}
              className="p-2 rounded-full border border-gray-200 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
              aria-label="Next testimonials"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Trust Badge */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5 }}
        className="mt-10 text-center"
      >
        <span className="inline-flex items-center gap-2 px-5 py-2 bg-gray-50 rounded-full border border-gray-100 text-xs text-gray-400">
          <motion.span
            className="w-1.5 h-1.5 rounded-full bg-indigo-500"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          {testimonials.length}+ real customer reviews
        </span>
      </motion.div>
    </section>
  );
}