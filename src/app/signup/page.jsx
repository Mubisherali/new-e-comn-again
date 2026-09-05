'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  Sparkles,
} from 'lucide-react';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push('/login');
      } else {
        setError(data.error || data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      await signIn('google', {
        callbackUrl: '/',
      });
    } catch (err) {
      setGoogleLoading(false);
      setError('Unable to continue with Google.');
    }
  };

  const passwordChecks = {
    length: password.length >= 8,
    number: /\d/.test(password),
    letter: /[A-Za-z]/.test(password),
  };

  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;

  return (
    <div className="min-h-screen flex bg-white">

      {/* =========================================================
          LEFT SIDE — BRAND VISUAL
      ========================================================= */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-[#4F39F6]"
      >
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&h=1400&fit=crop&crop=center"
            alt="Shopping"
            className="w-full h-full object-cover"
          />

          {/* Main Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#4F39F6]/95 via-[#4F39F6]/70 to-black/70" />

          {/* Subtle Grid */}
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)',
              backgroundSize: '45px 45px',
            }}
          />

          {/* Decorative Glow */}
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-purple-300/10 blur-3xl" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between w-full p-10 xl:p-14 text-white">

          {/* Logo */}
          <div>
            


              <motion.div
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <img
                  src="/footerlogo.png"
                  alt="NOVA"
                  width={145}
                  className="brightness-0 invert"
                />
              </motion.div>


       
          </div>

          {/* Main Message */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.7 }}
            className="max-w-lg"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md mb-6">
              <Sparkles className="w-3.5 h-3.5 text-white" />

              <span className="text-xs font-medium text-white/90">
                Welcome to NOVA
              </span>
            </div>

            <h2 className="text-4xl xl:text-5xl font-light leading-[1.1] tracking-tight mb-5">
              Everything you love,
              <br />
              <span className="font-semibold">
                all in one place.
              </span>
            </h2>

            <p className="text-white/65 text-sm xl:text-base leading-relaxed max-w-md">
              Create your NOVA account and unlock a simpler,
              smarter way to discover products you'll love.
            </p>

            {/* Features */}
            <div className="flex flex-wrap gap-3 mt-8">
              {[
                'Exclusive deals',
                'Fast checkout',
                'Easy tracking',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/10 backdrop-blur-sm"
                >
                  <div className="flex items-center justify-center w-4 h-4 rounded-full bg-white/15">
                    <Check className="w-2.5 h-2.5" />
                  </div>

                  <span className="text-xs text-white/75">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/35">
              © {new Date().getFullYear()} NOVA. All rights reserved.
            </p>

            <div className="hidden xl:flex items-center gap-2 text-xs text-white/30">
              <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
              Secure shopping experience
            </div>
          </div>
        </div>
      </motion.div>

      {/* =========================================================
          RIGHT SIDE — SIGNUP FORM
      ========================================================= */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7 }}
        className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12"
      >
        <div className="w-full max-w-[440px]">

          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-10">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight text-[#4F39F6]"
            >
              NOVA
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#4F39F6] mb-3">
              Get started
            </p>

            <h1 className="text-3xl sm:text-[34px] font-semibold tracking-tight text-gray-900">
              Create your account
            </h1>

            <p className="text-sm text-gray-500 mt-2">
              Join NOVA and start shopping smarter.
            </p>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
            >
              <p className="text-sm text-red-600">
                {error}
              </p>
            </motion.div>
          )}

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full name
              </label>

              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                  autoComplete="name"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-[#4F39F6] focus:bg-white focus:ring-4 focus:ring-[#4F39F6]/10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full h-12 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-[#4F39F6] focus:bg-white focus:ring-4 focus:ring-[#4F39F6]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">
                  Password
                </label>

                <span className="text-[11px] text-gray-400">
                  Minimum 8 characters
                </span>
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full h-12 pl-11 pr-12 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 outline-none transition-all placeholder:text-gray-400 hover:border-gray-300 focus:border-[#4F39F6] focus:bg-white focus:ring-4 focus:ring-[#4F39F6]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>

              {/* Password Strength */}
              {password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3"
                >
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-all ${passwordStrength >= level
                            ? 'bg-[#4F39F6]'
                            : 'bg-gray-200'
                          }`}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <PasswordRequirement
                      valid={passwordChecks.length}
                      text="8+ characters"
                    />

                    <PasswordRequirement
                      valid={passwordChecks.letter}
                      text="Letters"
                    />

                    <PasswordRequirement
                      valid={passwordChecks.number}
                      text="Number"
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Submit */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="group relative w-full h-12 mt-2 rounded-xl bg-[#4F39F6] hover:bg-[#432fe0] text-white font-medium text-sm shadow-lg shadow-[#4F39F6]/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>

              <span className="absolute inset-0 bg-gradient-to-r from-[#4F39F6] to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          </form>

          {/* Divider */}
          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>

            <div className="relative flex justify-center">
              <span className="bg-white px-4 text-xs text-gray-400">
                OR
              </span>
            </div>
          </div>

          {/* Google */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleGoogleSignup}
            disabled={googleLoading}
            className="w-full h-12 flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
            ) : (
              <svg
                className="w-5 h-5"
                viewBox="0 0 48 48"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />

                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />

                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />

                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}

            <span className="text-sm font-medium text-gray-700">
              {googleLoading
                ? 'Connecting...'
                : 'Continue with Google'}
            </span>
          </motion.button>

          {/* Login */}
          <p className="text-center text-sm text-gray-500 mt-7">
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-semibold text-[#4F39F6] hover:text-[#432fe0] transition-colors"
            >
              Sign in
            </Link>
          </p>

          {/* Security Note */}
          <p className="text-center text-[11px] text-gray-400 mt-6 leading-relaxed">
            By creating an account, you agree to NOVA's terms
            and acknowledge our privacy policy.
          </p>

        </div>
      </motion.div>
    </div>
  );
}


/* =========================================================
   PASSWORD REQUIREMENT
========================================================= */

function PasswordRequirement({ valid, text }) {
  return (
    <div
      className={`flex items-center gap-1.5 text-[11px] transition-colors ${valid ? 'text-[#4F39F6]' : 'text-gray-400'
        }`}
    >
      <div
        className={`flex items-center justify-center w-3.5 h-3.5 rounded-full ${valid
            ? 'bg-[#4F39F6]/10'
            : 'bg-gray-100'
          }`}
      >
        <Check className="w-2.5 h-2.5" />
      </div>

      {text}
    </div>
  );
}