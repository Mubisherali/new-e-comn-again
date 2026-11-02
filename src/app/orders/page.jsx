
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Package,
  ArrowRight,
  ShoppingBag,
  CalendarDays,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  Search,
  Box,
  Wallet,
  TrendingUp,
  SlidersHorizontal,
  ArrowUpRight,
} from "lucide-react";

// --------------------------------------------------
// STATUS CONFIGURATION
// --------------------------------------------------

const statusConfig = {
  pending: {
    label: "Pending",
    icon: Clock3,
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  processing: {
    label: "Processing",
    icon: RefreshCw,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
    border: "border-cyan-200",
    dot: "bg-cyan-500",
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    dot: "bg-red-500",
  },
};

const filters = [
  { label: "All orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getStatusConfig(status) {
  return (
    statusConfig[status?.toLowerCase()] || {
      label: status || "Pending",
      icon: Package,
      color: "text-slate-600",
      bg: "bg-slate-50",
      border: "border-slate-200",
      dot: "bg-slate-400",
    }
  );
}

function getTotalItems(order) {
  if (order.totalItems != null) {
    return Number(order.totalItems) || 0;
  }

  return (
    order.items?.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    ) || 0
  );
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(amount) {
  return `$${(Number(amount) || 0).toFixed(2)}`;
}

function getOrderId(order) {
  return order?._id || order?.id;
}

function getOrderNumber(order) {
  const id = getOrderId(order);

  return (
    order.orderNumber ||
    (id ? id.slice(-8).toUpperCase() : "N/A")
  );
}

function getFirstProduct(order) {
  return order.items?.[0] || null;
}

function getProductName(item) {
  return (
    item?.product?.name ||
    item?.productSnapshot?.name ||
    item?.name ||
    "Product"
  );
}

function getProductImage(item) {
  return (
    item?.product?.thumbnail ||
    item?.productSnapshot?.thumbnail ||
    item?.product?.images?.[0] ||
    item?.productSnapshot?.images?.[0] ||
    item?.thumbnail ||
    null
  );
}

// --------------------------------------------------
// LOADING SKELETON
// --------------------------------------------------

function OrdersSkeleton() {
  return (
    <main className="min-h-screen bg-[#f8f8fc]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-10">
          <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-slate-100" />
        </div>

        <div className="mb-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="mt-5 h-7 w-16 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex gap-4">
                <div className="h-16 w-16 animate-pulse rounded-xl bg-slate-100" />
                <div className="flex-1">
                  <div className="h-4 w-40 animate-pulse rounded bg-slate-100" />
                  <div className="mt-3 h-3 w-24 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

// --------------------------------------------------
// STATUS BADGE
// --------------------------------------------------

function StatusBadge({ status }) {
  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${config.bg} ${config.color} ${config.border}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
}

// --------------------------------------------------
// SUMMARY CARD
// --------------------------------------------------

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            {title}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-400">
        {description}
      </p>

      <div className="absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-slate-50 transition-transform duration-500 group-hover:scale-150" />
    </div>
  );
}

// --------------------------------------------------
// EMPTY STATE
// --------------------------------------------------

function EmptyState({ filtered, onClear }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm sm:py-20">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#4F39F6]/10">
        {filtered ? (
          <Search className="h-9 w-9 text-[#4F39F6]" />
        ) : (
          <Package className="h-9 w-9 text-[#4F39F6]" />
        )}
      </div>

      <h2 className="mt-6 text-xl font-bold tracking-tight text-slate-900">
        {filtered ? "No matching orders" : "No orders yet"}
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {filtered
          ? "We couldn't find any orders matching your current search or filter."
          : "Your order history is looking a little empty. Explore our collection and discover something you'll love."}
      </p>

      {filtered ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-7 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#4F39F6] hover:text-[#4F39F6]"
        >
          Clear filters
        </button>
      ) : (
        <Link
          href="/shop"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#3925d9]"
        >
          Start shopping
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

// --------------------------------------------------
// ORDER CARD
// --------------------------------------------------

function OrderCard({ order }) {
  const orderId = getOrderId(order);
  const firstItem = getFirstProduct(order);
  const productImage = getProductImage(firstItem);
  const productName = getProductName(firstItem);
  const totalItems = getTotalItems(order);
  const itemCount = order.items?.length || 0;

  return (
    <Link
      href={`/orders/${orderId}`}
      className="group block overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#4F39F6]/30 hover:shadow-lg hover:shadow-slate-200/50"
    >
      {/* Order header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4F39F6]/10 text-[#4F39F6]">
            <Package size={20} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
              Order #{getOrderNumber(order)}
            </p>

            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarDays size={13} />
              <span>{formatDate(order.createdAt)}</span>
            </div>
          </div>
        </div>

        <StatusBadge status={order.status} />
      </div>

      {/* Order body */}
      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-[88px] sm:w-[88px]">
              {productImage ? (
                <img
                  src={productImage}
                  alt={productName}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <ShoppingBag className="h-7 w-7 text-slate-300" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-bold text-slate-900 sm:text-base">
                {productName}
              </p>

              {itemCount > 1 && (
                <p className="mt-1 text-xs text-slate-400">
                  + {itemCount - 1} more{" "}
                  {itemCount - 1 === 1 ? "item" : "items"}
                </p>
              )}

              <p className="mt-2 text-xs font-medium text-slate-500">
                Total quantity: {totalItems}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:border-0 sm:pt-0">
            <div className="sm:text-right">
              <p className="text-xs font-medium text-slate-400">
                Order total
              </p>

              <p className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {formatPrice(order.totalPrice)}
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition duration-300 group-hover:bg-[#4F39F6] group-hover:text-white">
              <ChevronRight size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Card footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-3.5 sm:px-6">
        <span className="text-xs font-medium text-slate-400">
          {itemCount} {itemCount === 1 ? "product" : "products"}
        </span>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F39F6] transition group-hover:gap-2.5">
          View order details
          <ArrowUpRight size={14} />
        </span>
      </div>
    </Link>
  );
}

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // ----------------------------------------------
  // FETCH ORDERS
  // ----------------------------------------------

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      console.error("Fetch orders error:", err);
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (status === "authenticated") {
      fetchOrders();
    }
  }, [status, fetchOrders, router]);

  // ----------------------------------------------
  // SUMMARY DATA
  // ----------------------------------------------

  const summary = useMemo(() => {
    const totalOrders = orders.length;

    const activeOrders = orders.filter((order) =>
      ["pending", "processing", "shipped"].includes(
        order.status?.toLowerCase()
      )
    ).length;

    const deliveredOrders = orders.filter(
      (order) => order.status?.toLowerCase() === "delivered"
    ).length;

    const totalSpent = orders.reduce(
      (sum, order) => sum + (Number(order.totalPrice) || 0),
      0
    );

    return {
      totalOrders,
      activeOrders,
      deliveredOrders,
      totalSpent,
    };
  }, [orders]);

  // ----------------------------------------------
  // FILTERED ORDERS
  // ----------------------------------------------

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        activeFilter === "all" ||
        order.status?.toLowerCase() === activeFilter;

      const orderNumber = getOrderNumber(order).toLowerCase();

      const matchesSearch =
        !query ||
        orderNumber.includes(query) ||
        order.items?.some((item) =>
          getProductName(item).toLowerCase().includes(query)
        );

      return matchesStatus && matchesSearch;
    });
  }, [orders, activeFilter, searchQuery]);

  // ----------------------------------------------
  // FILTER COUNTS
  // ----------------------------------------------

  const getFilterCount = (filter) => {
    if (filter === "all") return orders.length;

    return orders.filter(
      (order) => order.status?.toLowerCase() === filter
    ).length;
  };

  // ----------------------------------------------
  // CLEAR FILTERS
  // ----------------------------------------------

  const clearFilters = () => {
    setActiveFilter("all");
    setSearchQuery("");
  };

  // ----------------------------------------------
  // LOADING
  // ----------------------------------------------

  if (status === "loading" || (loading && orders.length === 0 && !error)) {
    return <OrdersSkeleton />;
  }

  // ----------------------------------------------
  // PAGE
  // ----------------------------------------------

  return (
    <main className="min-h-screen bg-[#f8f8fc]">
      <div className="mx-auto max-w-7xl mt-14 md:mt-22 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

        {/* ========================================
            HEADER
        ======================================== */}

        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#4F39F6]">
              <ShoppingBag size={15} />
              <span>My account</span>
              <span className="text-slate-300">/</span>
              <span className="text-slate-400">Orders</span>
            </div>

            <h1 className="text-3xl font-black tracking-[-0.05em] text-slate-900 sm:text-4xl lg:text-5xl">
              My Orders<span className="text-[#4F39F6]">.</span>
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
              Keep track of your purchases, monitor delivery progress,
              and revisit your order history.
            </p>
          </div>

          <Link
            href="/shop"
            className="group inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#4F39F6] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition duration-300 hover:-translate-y-0.5 hover:bg-[#3925d9]"
          >
            Continue shopping
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* ========================================
            ERROR
        ======================================== */}

        {error && (
          <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
                <AlertCircle size={18} />
              </div>

              <div>
                <p className="text-sm font-bold text-red-800">
                  Couldn't load your orders
                </p>

                <p className="mt-1 text-xs leading-5 text-red-600">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
              />
              Try again
            </button>
          </div>
        )}

        {/* ========================================
            SUMMARY CARDS
        ======================================== */}

        {orders.length > 0 && (
          <section className="mb-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Order overview
              </h2>

              <span className="text-xs text-slate-400">
                Your shopping activity
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <SummaryCard
                title="Total orders"
                value={summary.totalOrders}
                description="Orders placed"
                icon={Box}
                accent="bg-[#4F39F6]/10 text-[#4F39F6]"
              />

              <SummaryCard
                title="Active orders"
                value={summary.activeOrders}
                description="Awaiting completion"
                icon={TrendingUp}
                accent="bg-amber-50 text-amber-600"
              />

              <SummaryCard
                title="Delivered"
                value={summary.deliveredOrders}
                description="Successfully delivered"
                icon={CheckCircle2}
                accent="bg-emerald-50 text-emerald-600"
              />

              <SummaryCard
                title="Total spent"
                value={formatPrice(summary.totalSpent)}
                description="Across all your orders"
                icon={Wallet}
                accent="bg-blue-50 text-blue-600"
              />
            </div>
          </section>
        )}

        {/* ========================================
            ORDER HISTORY
        ======================================== */}

        <section>
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Order history
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {orders.length} {orders.length === 1 ? "order" : "orders"} in your account
              </p>
            </div>

            {orders.length > 0 && (
              <button
                type="button"
                onClick={fetchOrders}
                disabled={loading}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#4F39F6]/30 hover:text-[#4F39F6] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh orders
              </button>
            )}
          </div>

          {orders.length > 0 && (
            <>
              {/* Search */}
              <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Search by order number or product..."
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#4F39F6] focus:ring-4 focus:ring-[#4F39F6]/10"
                  />
                </div>
              </div>

              {/* Status filters */}
              <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2">
                <SlidersHorizontal
                  size={16}
                  className="mr-1 shrink-0 text-slate-400"
                />

                {filters.map((filter) => {
                  const isActive = activeFilter === filter.value;
                  const count = getFilterCount(filter.value);

                  return (
                    <button
                      key={filter.value}
                      type="button"
                      onClick={() => setActiveFilter(filter.value)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                        isActive
                          ? "border-[#4F39F6] bg-[#4F39F6] text-white shadow-md shadow-[#4F39F6]/15"
                          : "border-slate-200 bg-white text-slate-600 hover:border-[#4F39F6]/30 hover:text-[#4F39F6]"
                      }`}
                    >
                      {filter.label}

                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ======================================
              ORDER LIST
          ====================================== */}

          {orders.length === 0 && !error ? (
            <EmptyState filtered={false} />
          ) : filteredOrders.length === 0 && !error ? (
            <EmptyState
              filtered={true}
              onClear={clearFilters}
            />
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order, index) => (
                <OrderCard
                  key={getOrderId(order) || index}
                  order={order}
                />
              ))}
            </div>
          )}
        </section>

        {/* ========================================
            BOTTOM TRUST MESSAGE
        ======================================== */}

        {orders.length > 0 && (
          <div className="mt-9 flex flex-col items-center justify-center gap-2 border-t border-slate-200 pt-7 text-center sm:flex-row sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4F39F6]/10">
              <CheckCircle2
                size={16}
                className="text-[#4F39F6]"
              />
            </div>

            <p className="text-xs leading-5 text-slate-400 sm:text-sm">
              Your order history is securely connected to your NOVA account.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
