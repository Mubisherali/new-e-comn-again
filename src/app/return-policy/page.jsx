'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  HiOutlineRefresh, 
  HiOutlineClock, 
  HiOutlineCreditCard, 
  HiOutlineMail,
  HiOutlineShieldCheck,
  HiOutlineTruck,
  HiOutlineQuestionMarkCircle
} from 'react-icons/hi';

export default function ReturnPolicyPage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 },
  };

  const sections = [
    {
      icon: HiOutlineClock,
      title: '30-Day Return Window',
      content: `You have 30 days from the date of delivery to return any unused item in its original packaging. Items must be in new condition with all tags and accessories included.`
    },
    {
      icon: HiOutlineRefresh,
      title: 'How to Initiate a Return',
      content: `To start a return, log in to your account, go to "Orders," select the order and item you wish to return, and follow the instructions. You'll receive a return label and instructions via email.`
    },
    {
      icon: HiOutlineTruck,
      title: 'Shipping for Returns',
      content: `We offer free return shipping for all orders. You'll receive a prepaid shipping label with your return instructions. Simply package your item and drop it off at the nearest carrier location.`
    },
    {
      icon: HiOutlineCreditCard,
      title: 'Refund Processing',
      content: `Once we receive and inspect your return, we'll process your refund within 3-5 business days. The refund will be issued to your original payment method. You'll receive a confirmation email when your refund is processed.`
    },
    {
      icon: HiOutlineShieldCheck,
      title: 'Damaged or Incorrect Items',
      content: `If you receive a damaged, defective, or incorrect item, contact us immediately within 48 hours of delivery. We'll arrange for a replacement or full refund at no extra cost to you.`
    },
    {
      icon: HiOutlineQuestionMarkCircle,
      title: 'Exceptions',
      content: `Certain items cannot be returned, including intimate apparel, perishable goods, gift cards, and items marked as "Final Sale." If you're unsure, please contact us before making a purchase.`
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-8 pt-24">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10"
      >
        <Link href="/" className="text-sm text-gray-400 hover:text-indigo-600 transition-colors">
          ← Back to Home
        </Link>
        <h1 className="text-3xl sm:text-4xl font-light tracking-tight text-gray-900 mt-4">
          Return <span className="font-semibold text-indigo-600">Policy</span>
        </h1>
        <p className="text-gray-400 text-sm mt-2">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-indigo-50/50 rounded-xl p-4 mb-8 border border-indigo-100"
        >
          <p className="text-sm text-indigo-800 font-medium flex items-center gap-2">
            <span className="text-lg">💡</span>
            We want you to love your purchase. If you're not satisfied, we'll make it right.
          </p>
        </motion.div>

        <div className="space-y-8">
          {sections.map((section, index) => {
            const Icon = section.icon;
            return (
              <motion.div
                key={index}
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                transition={{ delay: index * 0.08 }}
                className="border-b border-gray-100 last:border-0 pb-6 last:pb-0"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">
                      {section.title}
                    </h2>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {section.content}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 pt-6 border-t border-gray-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-gray-800">Still have questions?</p>
              <p className="text-xs text-gray-400">We're here to help</p>
            </div>
            <Link
              href="/contact"
              className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}