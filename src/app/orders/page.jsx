'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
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
} from 'lucide-react';

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session) {
      fetchOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, status]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/orders');
      const data = await response.json();

      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setError(data.message || 'Failed to load orders');
      }
    } catch (error) {
      console.error('Fetch orders error:', error);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return {
          label: 'Pending',
          bg: 'bg-amber-50',
          text: 'text-amber-700',
          border: 'border-amber-100',
          icon: Clock3,
        };

      case 'processing':
        return {
          label: 'Processing',
          bg: 'bg-cyan-50',
          text: 'text-cyan-700',
          border: 'border-cyan-100',
          icon: RefreshCw,
        };

      case 'shipped':
        return {
          label: 'Shipped',
          bg: 'bg-blue-50',
          text: 'text-blue-700',
          border: 'border-blue-100',
          icon: Truck,
        };

      case 'delivered':
        return {
          label: 'Delivered',
          bg: 'bg-emerald-50',
          text: 'text-emerald-700',
          border: 'border-emerald-100',
          icon: CheckCircle2,
        };

      case 'cancelled':
        return {
          label: 'Cancelled',
          bg: 'bg-red-50',
          text: 'text-red-700',
          border: 'border-red-100',
          icon: XCircle,
        };

      default:
        return {
          label: status || 'Pending',
          bg: 'bg-slate-50',
          text: 'text-slate-600',
          border: 'border-slate-200',
          icon: Package,
        };
    }
  };

  const getTotalItems = (order) => {
    if (order.totalItems) return order.totalItems;

    return (
      order.items?.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0),
        0
      ) || 0
    );
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  /* ---------------- Loading ---------------- */

  if (status === 'loading' || loading) {
    return (
      <main className="min-h-screen bg-[#f8f8fc]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          {/* Header skeleton */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-8 w-44 animate-pulse rounded-lg bg-slate-200" />
            </div>

            <div className="hidden h-10 w-36 animate-pulse rounded-xl bg-slate-200 sm:block" />
          </div>

          {/* Cards skeleton */}
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="h-16 animate-pulse bg-slate-100" />

                <div className="space-y-4 p-5">
                  <div className="flex gap-4">
                    <div className="h-16 w-16 animate-pulse rounded-xl bg-slate-100" />

                    <div className="flex-1">
                      <div className="h-4 w-48 animate-pulse rounded bg-slate-100" />
                      <div className="mt-3 h-3 w-24 animate-pulse rounded bg-slate-100" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  /* ---------------- Page ---------------- */

  return (
    <main className="min-h-screen bg-[#f8f8fc]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

        {/* ================= HEADER ================= */}

        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#4F39F6]">
              <ShoppingBag className="h-4 w-4" />
              <span>My Account</span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
              Track your purchases and view your complete order history.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#4F39F6]/30 hover:text-[#4F39F6]"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* ================= ERROR ================= */}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <div className="flex-1">
              <p className="text-sm font-semibold">
                Couldn't load your orders
              </p>

              <p className="mt-1 text-sm text-red-600">
                {error}
              </p>
            </div>

            <button
              type="button"
              onClick={fetchOrders}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= ORDER COUNT ================= */}

        {orders.length > 0 && (
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-900">
                {orders.length}
              </span>{' '}
              {orders.length === 1 ? 'order' : 'orders'} placed
            </p>
          </div>
        )}

        {/* ================= EMPTY STATE ================= */}

        {orders.length === 0 && !error ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <div className="flex min-h-[430px] flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#4F39F6]/10">
                <Package className="h-9 w-9 text-[#4F39F6]" />
              </div>

              <h2 className="mt-6 text-xl font-semibold text-slate-900">
                No orders yet
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                You haven't placed any orders yet. Explore our collection and
                find something you'll love.
              </p>

              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
              >
                Start Shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* ================= ORDERS ================= */

          <div className="space-y-4">
            {orders.map((order) => {
              const orderId = order._id || order.id;
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;

              const firstItem = order.items?.[0];

              const productImage =
                firstItem?.product?.thumbnail ||
                firstItem?.productSnapshot?.thumbnail;

              const productName =
                firstItem?.product?.name ||
                firstItem?.productSnapshot?.name ||
                'Product';

              const totalItems = getTotalItems(order);

              return (
                <Link
                  key={orderId}
                  href={`/orders/${orderId}`}
                  className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-[#4F39F6]/20 hover:shadow-md"
                >
                  {/* ================= ORDER HEADER ================= */}

                  <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4F39F6]/10">
                        <Package className="h-5 w-5 text-[#4F39F6]" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">
                          Order #
                          {order.orderNumber ||
                            orderId?.slice(-8).toUpperCase()}
                        </p>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays className="h-3.5 w-3.5" />
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status */}

                    <div
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {statusConfig.label}
                    </div>
                  </div>

                  {/* ================= ORDER BODY ================= */}

                  <div className="px-4 py-5 sm:px-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                      
                      {/* Product */}

                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-[72px] sm:w-[72px]">
                          {productImage ? (
                            <img
                              src={productImage}
                              alt={productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ShoppingBag className="h-6 w-6 text-slate-300" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-semibold text-slate-900 sm:text-base">
                            {productName}
                          </p>

                          {order.items?.length > 1 && (
                            <p className="mt-1 text-xs text-slate-400">
                              + {order.items.length - 1} more{' '}
                              {order.items.length - 1 === 1
                                ? 'item'
                                : 'items'}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-slate-500">
                            Quantity: {totalItems}
                          </p>
                        </div>
                      </div>

                      {/* Price */}

                      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:border-0 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-xs font-medium text-slate-400">
                            Total
                          </p>

                          <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                            $
                            {Number(order.totalPrice || 0).toFixed(2)}
                          </p>
                        </div>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 transition group-hover:bg-[#4F39F6]">
                          <ChevronRight className="h-5 w-5 text-slate-400 transition group-hover:text-white" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ================= FOOTER ================= */}

                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-6">
                    <span className="text-xs font-medium text-slate-400">
                      {order.items?.length || 0}{' '}
                      {order.items?.length === 1 ? 'product' : 'products'}
                    </span>

                    <span className="text-xs font-semibold text-[#4F39F6]">
                      View Order Details
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* ================= BOTTOM TRUST ================= */}

        {orders.length > 0 && (
          <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F39F6]/10">
              <CheckCircle2 className="h-4 w-4 text-[#4F39F6]" />
            </div>

            <p className="text-xs text-slate-400 sm:text-sm">
              Your order history is securely connected to your NOVA account.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}