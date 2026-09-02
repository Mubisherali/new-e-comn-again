'use client'

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useEffect, useState, useRef } from "react";
import { 
  Menu, 
  Search, 
  ShoppingBag, 
  X, 
  ChevronDown, 
  UserRound, 
  Heart, 
  Package, 
  LogIn,
  ArrowRight
} from 'lucide-react';

const navItems = [
  { label: 'Shop', href: '/shop' },
  { label: 'Electronics', href: '/shop?category=Electronics' },
  { label: 'Fashion', href: '/shop?category=Fashion' },
  { label: 'Books', href: '/shop?category=Books' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const { data: session, status } = useSession();
  const { itemCount, loading } = useCart();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const searchRef = useRef(null);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/');
    router.refresh();
    setIsMenuOpen(false);
  };

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
        setIsSearchExpanded(false);
        setIsMobileSearchOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Click outside to close search
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
        setIsSearchExpanded(false);
        setIsMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search API call with debounce
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const response = await fetch(
          `/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`
        );
        const data = await response.json();
        if (data.success) {
          setSearchResults(data.products || []);
          setIsSearchOpen(true);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setIsSearchExpanded(false);
      setIsMobileSearchOpen(false);
      setSearchQuery('');
    }
  };

  // ✅ Fixed: Handle product click - Navigate to shop with search query
  const handleResultClick = (productId) => {
    const query = searchQuery.trim();
    if (query) {
      router.push(`/shop?search=${encodeURIComponent(query)}`);
      setIsSearchOpen(false);
      setIsSearchExpanded(false);
      setIsMobileSearchOpen(false);
      setSearchQuery('');
    }
  };

  const toggleSearch = () => {
    setIsSearchExpanded(!isSearchExpanded);
    if (!isSearchExpanded) {
      setTimeout(() => {
        document.getElementById('searchInput')?.focus();
      }, 100);
    }
  };

  const toggleMobileSearch = () => {
    setIsMobileSearchOpen(!isMobileSearchOpen);
    if (!isMobileSearchOpen) {
      setTimeout(() => {
        document.getElementById('mobileSearchInput')?.focus();
      }, 100);
    }
  };

  const user = session?.user;
  const userPicture = user?.picture || null;
  const userName = user?.name || '';
  const userRole = user?.role || '';
  const userInitial = userName?.charAt(0)?.toUpperCase() || 'U';

  const getHighlightedText = (text, query) => {
    if (!query || !text) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    return text.split(regex).map((part, i) => 
      regex.test(part) ? (
        <span key={i} className="bg-yellow-200/60 font-medium">{part}</span>
      ) : part
    );
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/90 backdrop-blur-xl shadow-sm' 
        : 'bg-white border-b border-gray-100'
    }`}>
      {/* Top Bar */}
      <div className="hidden border-b border-gray-100 bg-gray-50/80 lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs text-gray-500">
          <p className="text-gray-400">✨ Thoughtful design. Everyday essentials.</p>
          <div className="flex items-center gap-5">
            <a href="tel:+1234567890" className="transition-colors hover:text-indigo-600 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              +12 345 6789 0
            </a>
            <a href="mailto:support@nova.com" className="transition-colors hover:text-indigo-600 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              support@nova.com
            </a>
            <button className="flex items-center gap-1 transition-colors hover:text-indigo-600" aria-label="Change language">
              EN <ChevronDown className="size-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        <div className="flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4">
          {/* Logo - Left */}
          <Link href="/" className="group flex shrink-0 items-center gap-2" aria-label="Nova home">
            <img src="/logo.png" alt="Nova" className="h-10 sm:h-14 w-auto" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-indigo-50 hover:text-indigo-600 ${
                  index === 0 ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Search - Expandable */}
          <div className={`hidden lg:flex items-center transition-all duration-300 ${
            isSearchExpanded ? 'flex-1 max-w-xl mx-4' : ''
          }`} ref={searchRef}>
            {isSearchExpanded ? (
              <div className="relative w-full">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    id="searchInput"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products, categories, or descriptions..."
                    className="w-full pl-10 pr-28 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
                    onFocus={() => searchQuery.length >= 2 && setIsSearchOpen(true)}
                  />
                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSearchExpanded(false);
                        setIsSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-full hover:bg-indigo-700 transition-colors"
                    >
                      Search
                    </button>
                  </div>
                </form>

                {/* Search Results Dropdown */}
                {isSearchOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto">
                    {searchLoading ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        <div className="inline-block w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2">Searching...</span>
                      </div>
                    ) : searchResults.length > 0 ? (
                      <>
                        <div className="p-2 border-b border-gray-100">
                          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                            Products ({searchResults.length})
                          </span>
                        </div>
                        {searchResults.map((product) => {
                          const productId = product._id || product.id;
                          const thumbnail = product.thumbnail || product.images?.[0] || null;
                          const price = product.minPrice || product.price || 0;

                          return (
                            <button
                              key={productId}
                              onClick={() => handleResultClick(productId)}
                              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 transition-colors text-left border-b border-gray-50 last:border-0"
                            >
                              {thumbnail ? (
                                <img
                                  src={thumbnail}
                                  alt={product.name}
                                  className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                                />
                              ) : (
                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                                  📦
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-800 truncate">
                                  {getHighlightedText(product.name, searchQuery)}
                                </p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  <span>{product.category}</span>
                                  <span>• ${price.toFixed(2)}</span>
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            </button>
                          );
                        })}
                        <button
                          onClick={() => {
                            router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                            setIsSearchOpen(false);
                            setIsSearchExpanded(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-4 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors text-center"
                        >
                          View all {searchResults.length} results →
                        </button>
                      </>
                    ) : searchQuery.length >= 2 ? (
                      <div className="p-4 text-center text-gray-500 text-sm">
                        <span>No products found for "<strong>{searchQuery}</strong>"</span>
                        <button
                          onClick={() => {
                            router.push(`/shop?search=${encodeURIComponent(searchQuery)}`);
                            setIsSearchOpen(false);
                            setIsSearchExpanded(false);
                            setSearchQuery('');
                          }}
                          className="block mx-auto mt-2 text-indigo-600 hover:underline text-sm"
                        >
                          Search for "{searchQuery}" anyway →
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 text-center text-gray-400 text-sm">
                        Type at least 2 characters to search
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={toggleSearch}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            )}
          </div>

          {/* Right Icons */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile Search Button */}
            <button 
              className="flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600 lg:hidden"
              onClick={toggleMobileSearch}
              aria-label="Search"
            >
              <Search className="size-[19px]" strokeWidth={1.8} aria-hidden="true" />
            </button>

            {/* Orders Link */}
            {session && (
              <Link
                href="/orders"
                className="hidden sm:flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
                aria-label="Orders"
              >
                <Package className="size-[19px]" strokeWidth={1.8} aria-hidden="true" />
              </Link>
            )}

            {/* Profile */}
            {session && user && (
              <Link
                href="/profile"
                className="hidden sm:flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
                aria-label="Account"
              >
                {userPicture ? (
                  <img
                    src={userPicture}
                    alt={userName}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-sm font-bold">
                    {userInitial}
                  </div>
                )}
              </Link>
            )}

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="hidden sm:flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
              aria-label="Wishlist"
            >
              <Heart className="size-[19px]" strokeWidth={1.8} aria-hidden="true" />
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
              aria-label={`Shopping bag, ${itemCount} items`}
            >
              <ShoppingBag className="size-[20px]" strokeWidth={1.8} aria-hidden="true" />
              {!loading && itemCount > 0 && (
                <span className="absolute right-0 top-0 flex size-[17px] items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {status === 'loading' ? (
              <div className="size-10 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : session && user ? (
              <div className="hidden sm:flex items-center gap-2">
                {userRole === 'admin' && (
                  <Link
                    href="/admin/orders"
                    className="text-xs font-semibold text-white bg-indigo-600 px-3 py-1.5 rounded-full hover:bg-indigo-700 transition-colors"
                  >
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-medium text-white bg-indigo-600 px-4 py-2 rounded-full hover:bg-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen((open) => !open)}
              className="flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600 lg:hidden"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* ✅ Mobile Search Bar */}
        {isMobileSearchOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="mobileSearchInput"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-20 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
                onFocus={() => searchQuery.length >= 2 && setIsSearchOpen(true)}
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSearchOpen(false);
                    setIsSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            {/* ✅ Mobile Search Results - Fixed click handler */}
            {isSearchOpen && searchResults.length > 0 && (
              <div className="mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-60 overflow-y-auto">
                {searchResults.map((product) => {
                  const productId = product._id || product.id;
                  const thumbnail = product.thumbnail || product.images?.[0] || null;
                  const price = product.minPrice || product.price || 0;

                  return (
                    <button
                      key={productId}
                      onClick={() => handleResultClick(productId)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 transition-colors text-left border-b border-gray-50 last:border-0"
                    >
                      {thumbnail ? (
                        <img
                          src={thumbnail}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded-lg flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
                          📦
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">
                          {getHighlightedText(product.name, searchQuery)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{product.category}</span>
                          <span>• ${price.toFixed(2)}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    const query = searchQuery.trim();
                    if (query) {
                      router.push(`/shop?search=${encodeURIComponent(query)}`);
                      setIsMobileSearchOpen(false);
                      setIsSearchOpen(false);
                      setSearchQuery('');
                    }
                  }}
                  className="w-full px-4 py-2.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 transition-colors text-center"
                >
                  View all {searchResults.length} results →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div id="mobile-navigation" className="border-t border-gray-100 py-5 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-gray-100 ${
                    index === 0 ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Quick Links */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
              <Link
                href="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <UserRound className="size-4" />
                Account
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setIsMenuOpen(false)}
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Heart className="size-4" />
                Wishlist
              </Link>
              <Link
                href="/orders"
                onClick={() => setIsMenuOpen(false)}
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Package className="size-4" />
                Orders
              </Link>
            </div>

            {/* Mobile Auth */}
            {session && user ? (
              <div className="mt-4 flex flex-col gap-2">
                {userRole === 'admin' && (
                  <Link
                    href="/admin/orders"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-100 px-4 py-3 text-sm font-semibold text-indigo-700"
                  >
                    🛡️ Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 transition-colors"
                >
                  <LogIn className="size-4 rotate-180" />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
              >
                <LogIn className="size-4" />
                Sign in
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}