import { getAuthSession } from "@/lib/auth";
import Link from "next/link";

export default async function Home() {
  const session = await getAuthSession();

  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
          {/* Animated Blobs */}
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-300/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-300/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-300/20 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 text-4xl animate-float">
            🚀
          </div>
          <div className="absolute top-40 right-1/4 text-5xl animate-float-delay">
            💎
          </div>
          <div className="absolute bottom-40 left-1/3 text-3xl animate-float-delay-2">
            ✨
          </div>
          <div className="absolute bottom-20 right-1/3 text-4xl animate-float">
            🛒
          </div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100/80 backdrop-blur-sm rounded-full mb-8 border border-indigo-200/50">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-600 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
            </span>
            <span className="text-sm font-medium text-indigo-700">
              🎉 New arrivals every week
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.1]">
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent bg-[length:200%] animate-gradient">
              Discover Amazing
            </span>
            <br />
            <span className="text-gray-800">Products Today</span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 leading-relaxed">
            Shop the latest trends with confidence. Quality products, fast delivery,
            and unbeatable prices — all in one place.
          </p>

          {/* Stats */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-8 sm:gap-12">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-indigo-600">50k+</span>
              <span className="text-sm text-gray-500">Happy Customers</span>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-200"></div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-indigo-600">10k+</span>
              <span className="text-sm text-gray-500">Products</span>
            </div>
            <div className="hidden sm:block w-px h-8 bg-gray-200"></div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-indigo-600">4.9⭐</span>
              <span className="text-sm text-gray-500">Average Rating</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="group relative px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-indigo-600/25 hover:-translate-y-1"
            >
              <span className="relative z-10 flex items-center gap-2">
                Start Shopping
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            </Link>

            {!session ? (
              <Link
                href="/signup"
                className="px-8 py-4 text-lg font-semibold text-gray-700 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl hover:border-indigo-600 hover:text-indigo-600 hover:bg-white transition-all duration-300"
              >
                Create Account
              </Link>
            ) : (
              <Link
                href="/wishlist"
                className="px-8 py-4 text-lg font-semibold text-gray-700 bg-white/80 backdrop-blur-sm border-2 border-gray-200 rounded-2xl hover:border-indigo-600 hover:text-indigo-600 hover:bg-white transition-all duration-300 flex items-center gap-2"
              >
                <span>❤️</span>
                My Wishlist
              </Link>
            )}
          </div>

          {/* Trust Badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Secure Payments
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              Free Shipping
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              24/7 Support
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-500">✓</span>
              30-Day Returns
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-2xl hover:bg-indigo-50/50 transition-all duration-300 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">🛒</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Wide Selection</h3>
              <p className="text-gray-500 text-sm">Thousands of products across multiple categories</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-purple-50/50 transition-all duration-300 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">🚀</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Fast Delivery</h3>
              <p className="text-gray-500 text-sm">Quick shipping to your doorstep</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-blue-50/50 transition-all duration-300 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">💳</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Secure Payments</h3>
              <p className="text-gray-500 text-sm">Safe and secure checkout process</p>
            </div>
            <div className="text-center p-6 rounded-2xl hover:bg-pink-50/50 transition-all duration-300 group">
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">❤️</div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">24/7 Support</h3>
              <p className="text-gray-500 text-sm">We're here to help anytime</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}