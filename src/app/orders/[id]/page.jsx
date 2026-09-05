'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  ArrowLeft,
  ArrowRight,
  Package,
  CalendarDays,
  Clock3,
  RefreshCw,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  ShoppingBag,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (session && id) {
      fetchOrderDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, status, id]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();

      if (data.success) {
        setOrder(data.order);
      } else {
        setError(data.message || 'Order not found');
      }
    } catch (error) {
      console.error('Fetch order error:', error);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (orderStatus) => {
    switch (orderStatus?.toLowerCase()) {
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
          label: orderStatus || 'Pending',
          bg: 'bg-slate-50',
          text: 'text-slate-600',
          border: 'border-slate-200',
          icon: Package,
        };
    }
  };

  const getStatusTimeline = () => {
    const steps = [
      {
        name: 'Pending',
        icon: Clock3,
      },
      {
        name: 'Processing',
        icon: RefreshCw,
      },
      {
        name: 'Shipped',
        icon: Truck,
      },
      {
        name: 'Delivered',
        icon: CheckCircle2,
      },
    ];

    const currentIndex = steps.findIndex(
      (step) => step.name.toLowerCase() === order?.status?.toLowerCase()
    );

    return steps.map((step, index) => ({
      ...step,
      isCompleted:
        order?.status?.toLowerCase() !== 'cancelled' &&
        index <= currentIndex,
      isActive:
        order?.status?.toLowerCase() !== 'cancelled' &&
        index === currentIndex,
      isUpcoming:
        order?.status?.toLowerCase() !== 'cancelled' &&
        index > currentIndex,
    }));
  };

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatShortDate = (date) => {
    if (!date) return 'N/A';

    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  /* ================= LOADING ================= */

  if (status === 'loading' || loading) {
    return (
      <main className="min-h-screen bg-[#f8f8fc]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="mb-8">
            <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
            <div className="mt-4 h-9 w-64 animate-pulse rounded-lg bg-slate-200" />
            <div className="mt-3 h-4 w-48 animate-pulse rounded bg-slate-200" />
          </div>

          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="h-20 animate-pulse bg-slate-100" />

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="h-5 w-40 animate-pulse rounded bg-slate-100" />
                  <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  /* ================= ERROR ================= */

  if (error || !order) {
    return (
      <main className="min-h-screen bg-[#f8f8fc]">
        <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-12">
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>

            <h1 className="mt-5 text-xl font-semibold text-slate-900">
              Order not found
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {error || 'We could not find this order.'}
            </p>

            <Link
              href="/orders"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const statusConfig = getStatusConfig(order.status);
  const StatusIcon = statusConfig.icon;
  const timeline = getStatusTimeline();

  const orderNumber =
    order.orderNumber || order._id?.slice(-8).toUpperCase();

  const totalItems =
    order.totalItems ||
    order.items?.reduce(
      (sum, item) => sum + (Number(item.quantity) || 0),
      0
    ) ||
    0;

  const totalPrice = Number(order.totalPrice || 0);

  return (
    <main className="min-h-screen bg-[#f8f8fc]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">

        {/* ================= HEADER ================= */}

        <div className="mb-7">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#4F39F6]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#4F39F6]">
                <Package className="h-4 w-4" />
                Order Details
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                Order #{orderNumber}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                <CalendarDays className="h-4 w-4" />
                <span>Placed on {formatDate(order.createdAt)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}
              >
                <StatusIcon className="h-4 w-4" />
                {statusConfig.label}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Order Total
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900">
                  ${totalPrice.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= STATUS TIMELINE ================= */}

        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-7">
            <h2 className="text-base font-semibold text-slate-900">
              Order Status
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Follow the progress of your order.
            </p>
          </div>

          {order.status?.toLowerCase() === 'cancelled' ? (
            <div className="flex items-center gap-4 rounded-xl border border-red-100 bg-red-50 p-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>

              <div>
                <p className="text-sm font-semibold text-red-800">
                  Order Cancelled
                </p>
                <p className="mt-1 text-xs text-red-600">
                  This order is no longer being processed.
                </p>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* Desktop connecting line */}

              <div className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-0.5 bg-slate-200 sm:block">
                <div
                  className="h-full bg-[#4F39F6] transition-all duration-500"
                  style={{
                    width:
                      timeline.length > 1
                        ? `${(timeline.filter((item) => item.isCompleted).length - 1) /
                            (timeline.length - 1) *
                            100}%`
                        : '0%',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-4 sm:gap-0">
                {timeline.map((item, index) => {
                  const StepIcon = item.icon;

                  return (
                    <div
                      key={item.name}
                      className="relative flex items-center gap-4 sm:flex-col sm:text-center"
                    >
                      <div
                        className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          item.isCompleted
                            ? 'border-[#4F39F6] bg-[#4F39F6] text-white'
                            : 'border-slate-200 bg-white text-slate-300'
                        } ${
                          item.isActive
                            ? 'ring-4 ring-[#4F39F6]/10'
                            : ''
                        }`}
                      >
                        <StepIcon className="h-5 w-5" />
                      </div>

                      <div className="sm:mt-3">
                        <p
                          className={`text-sm font-semibold ${
                            item.isCompleted
                              ? 'text-slate-900'
                              : 'text-slate-400'
                          }`}
                        >
                          {item.name}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          {item.isActive
                            ? 'Current status'
                            : item.isCompleted
                            ? 'Completed'
                            : 'Upcoming'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* ================= MAIN CONTENT ================= */}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">

          {/* ================= LEFT COLUMN ================= */}

          <div className="space-y-5">

            {/* ORDER ITEMS */}

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Order Items
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    {totalItems}{' '}
                    {totalItems === 1 ? 'item' : 'items'} in this order
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F39F6]/10">
                  <ShoppingBag className="h-4 w-4 text-[#4F39F6]" />
                </div>
              </div>

              <div className="px-5 sm:px-6">
                {order.items?.map((item, index) => {
                  const product = item.product;
                  const snapshot = item.productSnapshot || {};

                  const productId =
                    product?._id || product?.id || item.product;

                  const name =
                    product?.name || snapshot.name || 'Product';

                  const thumbnail =
                    product?.thumbnail || snapshot.thumbnail || '';

                  const variantDisplay = Object.values(
                    item.variant || {}
                  ).join(' / ');

                  const itemTotal =
                    Number(item.price || 0) * Number(item.quantity || 0);

                  return (
                    <div
                      key={index}
                      className={`flex gap-4 py-5 ${
                        index < order.items.length - 1
                          ? 'border-b border-slate-100'
                          : ''
                      }`}
                    >
                      {/* Image */}

                      <Link
                        href={`/product/${productId}`}
                        className="group shrink-0"
                      >
                        <div className="h-20 w-20 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 sm:h-24 sm:w-24">
                          {thumbnail ? (
                            <img
                              src={thumbnail}
                              alt={name}
                              className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ShoppingBag className="h-7 w-7 text-slate-300" />
                            </div>
                          )}
                        </div>
                      </Link>

                      {/* Product info */}

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${productId}`}
                          className="text-sm font-semibold text-slate-900 transition hover:text-[#4F39F6] sm:text-base"
                        >
                          <span className="line-clamp-2">
                            {name}
                          </span>
                        </Link>

                        {variantDisplay && (
                          <p className="mt-1.5 text-xs text-slate-400">
                            {variantDisplay}
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                          <span className="rounded-lg bg-slate-50 px-2.5 py-1 font-medium text-slate-500">
                            Qty: {item.quantity}
                          </span>

                          <span className="text-slate-400">
                            ${Number(item.price || 0).toFixed(2)} each
                          </span>
                        </div>
                      </div>

                      {/* Item total */}

                      <div className="shrink-0 text-right">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Total
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900 sm:text-base">
                          ${itemTotal.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ================= SHIPPING ADDRESS ================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F39F6]/10">
                  <MapPin className="h-5 w-5 text-[#4F39F6]" />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Shipping Address
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Delivery information
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  {order.shippingAddress?.fullName}
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {order.shippingAddress?.address}
                  <br />
                  {order.shippingAddress?.city},{' '}
                  {order.shippingAddress?.state}{' '}
                  {order.shippingAddress?.zipCode}
                  <br />
                  {order.shippingAddress?.country}
                </p>

                <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:gap-5">
                  {order.shippingAddress?.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone className="h-3.5 w-3.5 text-[#4F39F6]" />
                      {order.shippingAddress.phone}
                    </div>
                  )}

                  {order.shippingAddress?.email && (
                    <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#4F39F6]" />
                      <span className="truncate">
                        {order.shippingAddress.email}
                      </span>
                    </div>
                  )}
                </div>

                {order.shippingAddress?.notes && (
                  <div className="mt-4 border-t border-slate-200 pt-4">
                    <p className="text-xs font-semibold text-slate-500">
                      Delivery Notes
                    </p>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                      {order.shippingAddress.notes}
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* ================= RIGHT COLUMN ================= */}

          <aside className="space-y-5">

            {/* PAYMENT & SUMMARY */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4F39F6]/10">
                  <CreditCard className="h-5 w-5 text-[#4F39F6]" />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Payment Summary
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Order payment details
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs text-slate-400">
                  Payment Method
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-slate-900">
                  {order.paymentMethod || 'Cash on Delivery'}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-slate-900">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Shipping</span>
                  <span className="font-semibold text-emerald-600">
                    Free
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-end justify-between gap-4">
                    <span className="font-semibold text-slate-900">
                      Total
                    </span>

                    <span className="text-2xl font-bold tracking-tight text-[#4F39F6]">
                      ${totalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ORDER INFO */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-base font-semibold text-slate-900">
                Order Information
              </h2>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Order Number</span>
                  <span className="max-w-[170px] truncate font-medium text-slate-900">
                    #{orderNumber}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Order Date</span>
                  <span className="font-medium text-slate-900">
                    {formatShortDate(order.createdAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Items</span>
                  <span className="font-medium text-slate-900">
                    {totalItems}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-slate-500">Status</span>

                  <span className={`font-semibold ${statusConfig.text}`}>
                    {statusConfig.label}
                  </span>
                </div>
              </div>
            </section>

            {/* SECURITY */}

            <div className="flex gap-3 rounded-2xl border border-[#4F39F6]/10 bg-[#4F39F6]/5 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4F39F6]" />

              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Secure Order
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Your order information is securely connected to your NOVA
                  account.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* ================= ACTIONS ================= */}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#4F39F6]/30 hover:text-[#4F39F6]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F39F6] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4F39F6]/20 transition hover:bg-[#4330d8]"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>

          {order.status?.toLowerCase() === 'pending' && (
            <button
              type="button"
              onClick={() =>
                alert('Cancel order functionality coming soon!')
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <XCircle className="h-4 w-4" />
              Cancel Order
            </button>
          )}
        </div>
      </div>
    </main>
  );
}