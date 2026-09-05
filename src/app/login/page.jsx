'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';

export default function LoginPage() {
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
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
        setLoading(false);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');

    try {
      await signIn('google', {
        callbackUrl: '/',
      });
    } catch (error) {
      console.error('Google login error:', error);
      setError('Unable to continue with Google.');
      setGoogleLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f8fc] flex items-center justify-center p-0 lg:p-3">

      <div className="w-full max-w-[1400px] min-h-screen lg:min-h-[calc(100vh-48px)] lg:rounded-3xl overflow-hidden bg-white shadow-2xl shadow-indigo-100/50 flex">

        {/* =====================================================
            LEFT — BRAND / VISUAL SECTION
        ====================================================== */}

        <motion.section
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="hidden lg:flex lg:w-[48%] relative overflow-hidden bg-[#4F39F6]"
        >

          {/* Background image */}
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1400&h=1600&fit=crop&crop=center"
            alt="NOVA shopping"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Main gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#31218f]/95 via-[#4F39F6]/75 to-[#16104d]/95" />

          {/* Decorative glow */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-400/20 rounded-full blur-3xl" />

          {/* Grid decoration */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)',
              backgroundSize: '50px 50px',
            }}
          />

          <div className="relative z-10 w-full flex flex-col justify-between p-10 xl:p-14 text-white">

            {/* Logo */}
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

            {/* Center content */}
            <div className="max-w-lg">

              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6 }}
              >

                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3.5 py-2 mb-6 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span className="text-xs font-medium tracking-wide">
                    PREMIUM SHOPPING EXPERIENCE
                  </span>
                </div>

                <h2 className="text-4xl xl:text-5xl font-light tracking-tight leading-[1.1]">
                  Everything you love,
                  <br />
                  <span className="font-semibold">
                    all in one place.
                  </span>
                </h2>

                <p className="mt-5 text-sm xl:text-base text-white/65 leading-7 max-w-md">
                  Discover products you'll love, enjoy effortless
                  shopping, and experience a marketplace designed
                  around you.
                </p>

              </motion.div>

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6 }}
                className="mt-9 grid grid-cols-3 gap-3 max-w-md"
              >

                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
                  <ShoppingBag className="w-4 h-4 mb-3 text-white/80" />
                  <p className="text-xs font-medium">
                    Curated
                  </p>
                  <p className="text-[10px] text-white/45 mt-1">
                    Products
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
                  <ShieldCheck className="w-4 h-4 mb-3 text-white/80" />
                  <p className="text-xs font-medium">
                    Secure
                  </p>
                  <p className="text-[10px] text-white/45 mt-1">
                    Payments
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-md">
                  <CheckCircle2 className="w-4 h-4 mb-3 text-white/80" />
                  <p className="text-xs font-medium">
                    Trusted
                  </p>
                  <p className="text-[10px] text-white/45 mt-1">
                    Experience
                  </p>
                </div>

              </motion.div>

            </div>

            {/* Bottom */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="flex items-center justify-between"
            >
              <p className="text-[11px] text-white/35">
                © {new Date().getFullYear()} NOVA
              </p>

              <div className="flex items-center gap-2 text-[11px] text-white/35">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Shopping made simple
              </div>
            </motion.div>

          </div>
        </motion.section>


        {/* =====================================================
            RIGHT — LOGIN SECTION
        ====================================================== */}

        <motion.section
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="flex-1 flex items-center justify-center px-6 py-10 sm:px-10 lg:px-14 xl:px-20 relative overflow-hidden"
        >

          {/* Mobile background decoration */}
          <div className="absolute lg:hidden -top-32 -right-32 w-72 h-72 rounded-full bg-[#4F39F6]/5 blur-3xl" />

          <div className="w-full max-w-[430px] relative z-10">

            {/* Mobile Logo */}
            <div className="flex justify-center lg:hidden mb-10">
              <img
                src="/footerlogo.png"
                alt="NOVA"
                width={135}
              />
            </div>

            {/* Header */}
            <div className="mb-8">

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <p className="text-xs font-semibold text-[#4F39F6] uppercase tracking-[0.18em] mb-3">
                  Welcome back
                </p>

                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-900">
                  Sign in to NOVA
                </h1>

                <p className="text-sm text-gray-500 mt-2.5">
                  Access your account and continue shopping.
                </p>
              </motion.div>

            </div>


            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-red-500 text-xs font-bold">
                      !
                    </span>
                  </div>

                  <p className="text-sm text-red-600 leading-5">
                    {error}
                  </p>
                </div>
              </motion.div>
            )}


            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Email */}
              <div>

                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-gray-600 mb-2"
                >
                  Email address
                </label>

                <div
                  className={`relative rounded-xl border bg-gray-50/70 transition-all duration-200 ${email
                      ? 'border-[#4F39F6]/40 bg-white shadow-sm shadow-indigo-100/50'
                      : 'border-gray-200 hover:border-gray-300'
                    }`}
                >

                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full pl-11 pr-4 py-3.5 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 rounded-xl"
                    required
                  />

                </div>

              </div>


              {/* Password */}
              <div>

                <div className="flex items-center justify-between mb-2">

                  <label
                    htmlFor="password"
                    className="text-xs font-semibold text-gray-600"
                  >
                    Password
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#4F39F6] hover:text-[#3f2bc7] transition-colors"
                  >
                    Forgot password?
                  </Link>

                </div>

                <div
                  className={`relative rounded-xl border bg-gray-50/70 transition-all duration-200 ${password
                      ? 'border-[#4F39F6]/40 bg-white shadow-sm shadow-indigo-100/50'
                      : 'border-gray-200 hover:border-gray-300'
                    }`}
                >

                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-400" />

                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full pl-11 pr-12 py-3.5 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 rounded-xl"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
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

              </div>


              {/* Remember */}
              <div className="flex items-center gap-2 pt-0.5">

                <input
                  id="remember"
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-[#4F39F6] focus:ring-[#4F39F6]"
                />

                <label
                  htmlFor="remember"
                  className="text-xs text-gray-500 cursor-pointer"
                >
                  Keep me signed in
                </label>

              </div>


              {/* Submit */}
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                type="submit"
                disabled={loading || googleLoading}
                className="w-full h-[52px] rounded-xl bg-[#4F39F6] hover:bg-[#432ed1] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-[#4F39F6]/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >

                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}

              </motion.button>

            </form>


            {/* Divider */}
            <div className="relative my-7">

              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>

              <div className="relative flex justify-center">
                <span className="px-4 bg-white text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                  Or continue with
                </span>
              </div>

            </div>


            {/* Google */}
            <motion.button
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
              className="w-full h-[52px] rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 text-gray-700 text-sm font-medium flex items-center justify-center gap-3 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >

              {googleLoading ? (
                <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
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

              <span>
                {googleLoading
                  ? 'Connecting...'
                  : 'Continue with Google'}
              </span>

            </motion.button>


            {/* Signup */}
            <p className="text-center text-sm text-gray-500 mt-7">

              Don't have an account?{' '}

              <Link
                href="/signup"
                className="font-semibold text-[#4F39F6] hover:text-[#3f2bc7] transition-colors"
              >
                Create an account
              </Link>

            </p>


            {/* Security note */}
            <div className="flex items-center justify-center gap-2 mt-8 text-[11px] text-gray-400">

              <ShieldCheck className="w-3.5 h-3.5" />

              <span>
                Your information is securely protected
              </span>

            </div>

          </div>

        </motion.section>

      </div>

    </main>
  );
}