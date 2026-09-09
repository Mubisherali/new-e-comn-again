'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { 
  HiOutlineShieldCheck, 
  HiOutlineLockClosed, 
  HiOutlineCog, 
  HiOutlineMail,
  HiOutlineUser,
  HiOutlineDatabase,
  HiOutlineGlobe
} from 'react-icons/hi';

export default function PrivacyPolicyPage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 },
  };

  const sections = [
    {
      icon: HiOutlineShieldCheck,
      title: 'Information We Collect',
      content: `We collect information you provide directly, such as when you create an account, make a purchase, or contact us. This includes your name, email address, phone number, shipping address, and payment information. We also automatically collect certain information about your device and usage patterns.`
    },
    {
      icon: HiOutlineLockClosed,
      title: 'How We Use Your Information',
      content: `We use your information to process orders, communicate with you, improve our services, and personalize your experience. We may also use it to send promotional offers, but you can opt out at any time.`
    },
    {
      icon: HiOutlineDatabase,
      title: 'Data Security',
      content: `We implement industry-standard security measures to protect your personal information. All payment transactions are encrypted using SSL technology. We never store your full payment details on our servers.`
    },
    {
      icon: HiOutlineGlobe,
      title: 'Cookies & Tracking',
      content: `We use cookies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can control cookie settings in your browser preferences.`
    },
    {
      icon: HiOutlineUser,
      title: 'Your Rights',
      content: `You have the right to access, modify, or delete your personal information at any time. You can do this through your account settings or by contacting us directly.`
    },
    {
      icon: HiOutlineMail,
      title: 'Contact Us',
      content: `If you have any questions about our privacy policy, please contact us at privacy@nova.com or through our contact page.`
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
          Privacy <span className="font-semibold text-indigo-600">Policy</span>
        </h1>
        <p className="text-gray-400 text-sm mt-2">
          Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </motion.div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-sm text-gray-500 leading-relaxed mb-8"
        >
          At Nova, we take your privacy seriously. This policy describes how we collect, use, and protect your personal information when you use our website and services.
        </motion.p>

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
          <p className="text-xs text-gray-400">
            We reserve the right to update this privacy policy at any time. Changes will be posted on this page with an updated date.
          </p>
        </motion.div>
      </div>
    </div>
  );
}