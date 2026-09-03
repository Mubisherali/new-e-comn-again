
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
} from "lucide-react";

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
  const mobileSearchRef = useRef(null);

  // -----------------------------------------
  // LOGOUT
  // -----------------------------------------

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/');
    router.refresh();
    setIsMenuOpen(false);
  };

  // -----------------------------------------
  // SCROLL + ESCAPE
  // -----------------------------------------

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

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

  // -----------------------------------------
  // CLICK OUTSIDE SEARCH
  // -----------------------------------------

  useEffect(() => {
    const handleClickOutside = (event) => {
      const target = event.target;

      const insideDesktopSearch =
        searchRef.current?.contains(target);

      const insideMobileSearch =
        mobileSearchRef.current?.contains(target);

      if (!insideDesktopSearch && !insideMobileSearch) {
        setIsSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // -----------------------------------------
  // SEARCH API WITH DEBOUNCE
  // -----------------------------------------

  useEffect(() => {
    const query = searchQuery.trim();

    if (query.length < 2) {
      setSearchResults([]);
      setIsSearchOpen(false);
      setSearchLoading(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setSearchLoading(true);

      try {
        const response = await fetch(
          `/api/products?search=${encodeURIComponent(query)}&limit=5`
        );

        const data = await response.json();

        if (data.success) {
          setSearchResults(data.products || []);
          setIsSearchOpen(true);
        } else {
          setSearchResults([]);
          setIsSearchOpen(true);
        }
      } catch (error) {
        console.error('Search error:', error);
        setSearchResults([]);
        setIsSearchOpen(true);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // -----------------------------------------
  // CLOSE SEARCH
  // -----------------------------------------

  const closeSearch = () => {
    setIsSearchOpen(false);
    setIsSearchExpanded(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');
  };

  // -----------------------------------------
  // SEARCH SUBMIT
  // -----------------------------------------

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    setIsSearchOpen(false);
    setIsSearchExpanded(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');

    router.push(`/shop?search=${encodeURIComponent(query)}`);
  };

  // -----------------------------------------
  // RESULT CLICK
  // -----------------------------------------
  //
  // IMPORTANT:
  // We use the PRODUCT NAME when clicking a result.
  // This keeps your existing /shop?search=... system.
  //
  // If your product detail route is something like
  // /product/[id], this can later be changed.
  // -----------------------------------------

  const handleResultClick = (product) => {
    const query = searchQuery.trim();
    const productId = product?._id || product?.id;

    if (!query || !productId) return;

    setIsSearchOpen(false);
    setIsSearchExpanded(false);
    setIsMobileSearchOpen(false);
    setSearchQuery('');

    router.push(
      `/shop?search=${encodeURIComponent(query)}&selected=${encodeURIComponent(productId)}`
    );
  };

  // -----------------------------------------
  // DESKTOP SEARCH TOGGLE
  // -----------------------------------------

  const toggleSearch = () => {
    setIsSearchExpanded((prev) => {
      const next = !prev;

      if (next) {
        setTimeout(() => {
          document.getElementById('searchInput')?.focus();
        }, 100);
      } else {
        setIsSearchOpen(false);
        setSearchQuery('');
      }

      return next;
    });
  };

  // -----------------------------------------
  // MOBILE SEARCH TOGGLE
  // -----------------------------------------

  const toggleMobileSearch = () => {
    setIsMobileSearchOpen((prev) => {
      const next = !prev;

      if (next) {
        // Close mobile menu when opening search
        setIsMenuOpen(false);

        setTimeout(() => {
          document.getElementById('mobileSearchInput')?.focus();
        }, 100);
      } else {
        setIsSearchOpen(false);
        setSearchQuery('');
      }

      return next;
    });
  };

  // -----------------------------------------
  // USER
  // -----------------------------------------

  const user = session?.user;

  const userPicture = user?.picture || null;
  const userName = user?.name || '';
  const userRole = user?.role || '';

  const userInitial =
    userName?.charAt(0)?.toUpperCase() || 'U';

  // -----------------------------------------
  // HIGHLIGHT SEARCH TEXT
  // -----------------------------------------

  const getHighlightedText = (text, query) => {
    if (!query || !text) return text;

    const escapedQuery = query.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const regex = new RegExp(`(${escapedQuery})`, 'gi');

    return text.split(regex).map((part, i) => {
      const isMatch =
        part.toLowerCase() === query.toLowerCase();

      return isMatch ? (
        <span
          key={i}
          className="bg-yellow-200/60 font-medium"
        >
          {part}
        </span>
      ) : (
        part
      );
    });
  };

  // -----------------------------------------
  // RESULT UI
  // -----------------------------------------

  const SearchResults = ({ mobile = false }) => {
    if (!isSearchOpen) return null;

    return (
      <div
        className={
          mobile
            ? "mt-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-72 overflow-y-auto relative z-[100]"
            : "absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-[100] max-h-96 overflow-y-auto"
        }
      >
        {searchLoading ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            <div className="inline-block w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <span className="ml-2">
              Searching...
            </span>
          </div>
        ) : searchResults.length > 0 ? (
          <>
            <div className="p-2 border-b border-gray-100">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                Products ({searchResults.length})
              </span>
            </div>

            {searchResults.map((product) => {
              const productId =
                product._id || product.id;

              const thumbnail =
                product.thumbnail ||
                product.images?.[0] ||
                null;

              const price =
                product.minPrice ??
                product.price ??
                0;

              return (
                <button
                  key={productId}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleResultClick(product);
                  }}

                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 active:bg-indigo-100 transition-colors text-left border-b border-gray-50 last:border-0 cursor-pointer touch-manipulation"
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
                      {getHighlightedText(
                        product.name,
                        searchQuery
                      )}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>
                        {product.category}
                      </span>

                      <span>
                        • ${Number(price).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className="w-4 h-4 text-gray-400 flex-shrink-0"
                  />
                </button>
              );
            })}

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSearchSubmit(e);
              }}
              className="w-full px-4 py-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50 active:bg-indigo-100 transition-colors text-center cursor-pointer touch-manipulation"
            >
              View all {searchResults.length} results →
            </button>
          </>
        ) : searchQuery.trim().length >= 2 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            <span>
              No products found for "
              <strong>{searchQuery}</strong>"
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSearchSubmit(e);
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
    );
  };

  // -----------------------------------------
  // JSX
  // -----------------------------------------

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-white/90 backdrop-blur-xl shadow-sm'
        : 'bg-white border-b border-gray-100'
        }`}
    >
      {/* TOP BAR */}
      <div className="hidden border-b border-gray-100 bg-gray-50/80 lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 text-xs text-gray-500">
          <p className="text-gray-400">
            ✨ Thoughtful design. Everyday essentials.
          </p>

          <div className="flex items-center gap-5">
            <a
              href="tel:+1234567890"
              className="transition-colors hover:text-indigo-600 flex items-center gap-1.5"
            >
              +12 345 6789 0
            </a>

            <a
              href="mailto:support@nova.com"
              className="transition-colors hover:text-indigo-600 flex items-center gap-1.5"
            >
              support@nova.com
            </a>

            <button
              className="flex items-center gap-1 transition-colors hover:text-indigo-600"
              aria-label="Change language"
            >
              EN
              <ChevronDown
                className="size-3"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* MAIN NAVBAR */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        <div className="flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4">

          {/* LOGO */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2"
            aria-label="Nova home"
          >
            <img
              src="/logo.png"
              alt="Nova"
              className="h-10 sm:h-14 w-auto"
            />
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-indigo-50 hover:text-indigo-600 ${index === 0
                  ? 'text-indigo-600 bg-indigo-50'
                  : 'text-gray-600'
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* DESKTOP SEARCH */}
          <div
            ref={searchRef}
            className={`hidden lg:flex items-center transition-all duration-300 ${isSearchExpanded
              ? 'flex-1 max-w-xl mx-4'
              : ''
              }`}
          >
            {isSearchExpanded ? (
              <div className="relative w-full">
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative"
                >
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                  <input
                    id="searchInput"
                    type="text"
                    value={searchQuery}
                    onChange={(e) =>
                      setSearchQuery(e.target.value)
                    }
                    placeholder="Search products, categories, or descriptions..."
                    className="w-full pl-10 pr-28 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
                    onFocus={() =>
                      searchQuery.trim().length >= 2 &&
                      setIsSearchOpen(true)
                    }
                  />

                  <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={closeSearch}
                      className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
                      aria-label="Close search"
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

                <SearchResults />
              </div>
            ) : (
              <button
                type="button"
                onClick={toggleSearch}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 hover:text-indigo-600 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            )}
          </div>

          {/* RIGHT ICONS */}
          <div className="flex items-center gap-1 sm:gap-2">

            {/* MOBILE SEARCH BUTTON */}
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600 lg:hidden"
              onClick={toggleMobileSearch}
              aria-label="Search"
              aria-expanded={isMobileSearchOpen}
            >
              {isMobileSearchOpen ? (
                <X
                  className="size-[19px]"
                  strokeWidth={1.8}
                />
              ) : (
                <Search
                  className="size-[19px]"
                  strokeWidth={1.8}
                />
              )}
            </button>

            {/* ORDERS */}
            {session && (
              <Link
                href="/orders"
                className="hidden sm:flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
                aria-label="Orders"
              >
                <Package
                  className="size-[19px]"
                  strokeWidth={1.8}
                />
              </Link>
            )}

            {/* PROFILE */}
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

            {/* WISHLIST */}
            <Link
              href="/wishlist"
              className="hidden sm:flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
              aria-label="Wishlist"
            >
              <Heart
                className="size-[19px]"
                strokeWidth={1.8}
              />
            </Link>

            {/* CART */}
            <Link
              href="/cart"
              className="relative flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600"
              aria-label={`Shopping bag, ${itemCount} items`}
            >
              <ShoppingBag
                className="size-[20px]"
                strokeWidth={1.8}
              />

              {!loading && itemCount > 0 && (
                <span className="absolute right-0 top-0 flex size-[17px] items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* AUTH */}
            {status === 'loading' ? (
              <div className="size-10 flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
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
                  type="button"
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

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={() =>
                setIsMenuOpen((open) => !open)
              }
              className="flex size-10 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-indigo-600 lg:hidden"
              aria-label={
                isMenuOpen
                  ? 'Close menu'
                  : 'Open menu'
              }
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
            >
              {isMenuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          </div>
        </div>

        {/* -----------------------------------------
            MOBILE SEARCH
        ----------------------------------------- */}

        {isMobileSearchOpen && (
          <div
            ref={mobileSearchRef}
            className="lg:hidden py-4 border-t border-gray-100 relative z-[100] bg-white"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="relative"
            >
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

              <input
                id="mobileSearchInput"
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(e.target.value)
                }
                placeholder="Search products..."
                className="w-full pl-9 pr-20 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all duration-200"
                onFocus={() =>
                  searchQuery.trim().length >= 2 &&
                  setIsSearchOpen(true)
                }
                autoFocus
              />

              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={closeSearch}
                  className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
                  aria-label="Close search"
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

            {/* MOBILE RESULTS */}
            <SearchResults mobile />
          </div>
        )}

        {/* -----------------------------------------
            MOBILE MENU
        ----------------------------------------- */}

        {isMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-gray-100 py-5 lg:hidden"
          >
            <nav
              className="flex flex-col gap-1"
              aria-label="Mobile navigation"
            >
              {navItems.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() =>
                    setIsMenuOpen(false)
                  }
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-gray-100 ${index === 0
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-600'
                    }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* QUICK LINKS */}
            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
              <Link
                href="/profile"
                onClick={() =>
                  setIsMenuOpen(false)
                }
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <UserRound className="size-4" />
                Account
              </Link>

              <Link
                href="/wishlist"
                onClick={() =>
                  setIsMenuOpen(false)
                }
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Heart className="size-4" />
                Wishlist
              </Link>

              <Link
                href="/orders"
                onClick={() =>
                  setIsMenuOpen(false)
                }
                className="flex flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Package className="size-4" />
                Orders
              </Link>
            </div>

            {/* MOBILE AUTH */}
            {session && user ? (
              <div className="mt-4 flex flex-col gap-2">
                {userRole === 'admin' && (
                  <Link
                    href="/admin/orders"
                    onClick={() =>
                      setIsMenuOpen(false)
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-100 px-4 py-3 text-sm font-semibold text-indigo-700"
                  >
                    🛡️ Admin Panel
                  </Link>
                )}

                <button
                  type="button"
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
                onClick={() =>
                  setIsMenuOpen(false)
                }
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
