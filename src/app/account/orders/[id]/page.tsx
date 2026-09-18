"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getOrderByIdAction, cancelOrderAction, requestReturnAction } from "@/actions/order";
import { formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  Package,
  Truck,
  MapPin,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  Ban,
} from "lucide-react";

const RETURN_REASONS = [
  "Wrong size",
  "Wrong product",
  "Damaged product",
  "Product doesn't match description",
  "Changed my mind",
  "Other",
];

export default function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  // Return Modal State
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [returnNotes, setReturnNotes] = useState("");
  const [requestingReturn, setRequestingReturn] = useState(false);
  const [returnError, setReturnError] = useState<string | null>(null);

  const fetchOrder = async () => {
    try {
      const res = await getOrderByIdAction(id);
      if (res.success && res.data) {
        setOrder(res.data);
      } else {
        setError(res.error || "Could not find order details.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancelOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCancelling(true);
    setCancelError(null);

    const res = await cancelOrderAction(id, cancelReason);
    if (res.success) {
      setCancelModalOpen(false);
      fetchOrder();
    } else {
      setCancelError(res.error || "Failed to cancel order.");
    }
    setCancelling(false);
  };

  const handleRequestReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestingReturn(true);
    setReturnError(null);

    const fullReason = returnNotes.trim()
      ? `${returnReason} - ${returnNotes.trim()}`
      : returnReason;

    const res = await requestReturnAction(id, fullReason);
    if (res.success) {
      setReturnModalOpen(false);
      fetchOrder();
    } else {
      setReturnError(res.error || "Failed to submit return request.");
    }
    setRequestingReturn(false);
  };

  if (loading) {
    return (
      <div className="p-16 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
        <span>Loading order details...</span>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-16 text-center rounded-3xl bg-neutral-900/40 border border-neutral-850 space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-base font-bold text-white">Order not found</h2>
        <p className="text-xs text-neutral-400">{error || "Unable to display this order."}</p>
        <Link
          href="/account/orders"
          className="inline-block px-5 py-2.5 rounded-full bg-neutral-800 text-white text-xs font-bold"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  // Can cancel if PENDING, CONFIRMED, or PROCESSING
  const canCancel = ["PENDING", "CONFIRMED", "PROCESSING"].includes(order.orderStatus);
  // Can request return if DELIVERED
  const canReturn = order.orderStatus === "DELIVERED";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-850 pb-6">
        <div>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all orders</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-2xl font-extrabold text-white font-mono">
              #{order.orderNumber}
            </h1>
            <span
              className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                order.orderStatus === "DELIVERED"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : order.orderStatus === "CANCELLED"
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
              }`}
            >
              {order.orderStatus.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        {/* Action Buttons: Cancel or Return */}
        <div className="flex items-center gap-3">
          {canCancel && (
            <button
              onClick={() => setCancelModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Cancel Order</span>
            </button>
          )}

          {canReturn && (
            <button
              onClick={() => setReturnModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Request Return</span>
            </button>
          )}

          <Link
            href={`/track-order?orderNumber=${order.orderNumber}&contact=${encodeURIComponent(order.customer.email)}`}
            className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            <span>Live Tracking</span>
          </Link>
        </div>
      </div>

      {/* Main Grid: Items + Shipping */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Items Purchased List */}
        <div className="md:col-span-7 rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
            <Package className="w-4 h-4" />
            <span>Garment Items ({order.items.length})</span>
          </h2>

          <div className="divide-y divide-neutral-800">
            {order.items.map((it: any, idx: number) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-16 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                    {it.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.image} alt={it.productName} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-5 h-5 text-neutral-700" />
                    )}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-white">{it.productName}</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {it.color} • Size <span className="text-white font-bold">{it.size}</span>
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      Qty: {it.quantity} × {formatPrice(it.unitPrice)}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-white">
                  {formatPrice(it.totalPrice)}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing Breakdown */}
          <div className="pt-4 border-t border-neutral-850 space-y-2 text-xs text-neutral-300">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono text-white">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Discount</span>
                <span className="font-mono">-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee ({order.deliveryZoneName})</span>
              <span className="font-mono text-white">{formatPrice(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-neutral-850 text-sm font-bold text-white">
              <span>Total Paid</span>
              <span className="font-mono text-amber-400 text-base">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Meta */}
        <div className="md:col-span-5 space-y-6">
          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>Shipping Information</span>
            </h2>

            <div className="text-xs space-y-2 text-neutral-300">
              <p className="font-bold text-white">{order.shippingAddress.fullName}</p>
              <p className="text-neutral-400 font-mono">{order.shippingAddress.phone}</p>
              <p>
                {order.shippingAddress.area}, {order.shippingAddress.city}
              </p>
              <p className="text-neutral-400">{order.shippingAddress.region} Region, Ghana</p>
              {order.shippingAddress.street && (
                <p className="text-neutral-400">Street: {order.shippingAddress.street}</p>
              )}
              {order.shippingAddress.landmark && (
                <p className="text-neutral-400 italic">Landmark: {order.shippingAddress.landmark}</p>
              )}
            </div>

            {order.notes && (
              <div className="pt-3 border-t border-neutral-850 text-[11px] text-neutral-400">
                <span className="font-bold text-neutral-300 block mb-1">Customer Notes:</span>
                <span>{order.notes}</span>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Payment & Security
            </h2>
            <div className="text-xs space-y-1.5 text-neutral-300">
              <div className="flex justify-between">
                <span>Method</span>
                <span className="font-semibold text-white">Paystack Gateway</span>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-bold text-emerald-400">{order.paymentStatus}</span>
              </div>
              {order.paymentReference && (
                <div className="flex justify-between text-[11px] text-neutral-400">
                  <span>Reference</span>
                  <span className="font-mono">{order.paymentReference}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-white">Cancel Order #{order.orderNumber}</h3>
            <p className="text-xs text-neutral-400">
              Are you sure you want to cancel this order? Since this order has not been dispatched yet, cancellation is permitted and reserved stock will be automatically restored.
            </p>

            <form onSubmit={handleCancelOrder} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-neutral-400 font-semibold">Reason for Cancellation</label>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Changed my mind / ordered incorrect size"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500 resize-none text-xs"
                />
              </div>

              {cancelError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {cancelError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {cancelling ? "Cancelling..." : "Confirm Cancellation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Request Modal */}
      {returnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-white">Request Return for #{order.orderNumber}</h3>
            <p className="text-xs text-neutral-400">
              Please select the primary reason for your return. Our operations team will review your request.
            </p>

            <form onSubmit={handleRequestReturn} className="space-y-4">
              <div className="space-y-1.5 text-xs">
                <label className="text-neutral-400 font-semibold">Primary Reason</label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500 text-xs"
                >
                  {RETURN_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-xs">
                <label className="text-neutral-400 font-semibold">Additional Details (Optional)</label>
                <textarea
                  rows={3}
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  placeholder="Provide any additional comments or garment condition details..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none text-xs"
                />
              </div>

              {returnError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {returnError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReturnModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={requestingReturn}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-xs font-bold text-neutral-950 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {requestingReturn ? "Submitting..." : "Submit Return Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
