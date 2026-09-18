"use client";

import React, { useState, useEffect, useTransition, use } from "react";
import Link from "next/link";
import {
  getOrderDetailsAction,
  updateOrderStatusAction,
  cancelOrderAdminAction,
} from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  ShoppingBag,
  User,
  MapPin,
  CreditCard,
  Truck,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
} from "lucide-react";

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadOrder = async () => {
    setLoading(true);
    const res = await getOrderDetailsAction(orderId);
    if (res.success && res.data) {
      setOrder(res.data);
      setSelectedStatus(res.data.orderStatus);
      setTrackingNumber(res.data.trackingNumber || "");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    startTransition(async () => {
      const res = await updateOrderStatusAction(orderId, selectedStatus, trackingNumber);
      if (res.success) {
        setMsg({ type: "success", text: res.message || "Order updated successfully." });
        await loadOrder();
      } else {
        setMsg({ type: "error", text: res.error || "Failed to update order status." });
      }
    });
  };

  const handleCancelOrder = () => {
    startTransition(async () => {
      const res = await cancelOrderAdminAction(orderId, cancelReason);
      if (res.success) {
        setMsg({ type: "success", text: res.message || "Order cancelled & stock restored." });
        setShowCancelModal(false);
        await loadOrder();
      } else {
        setMsg({ type: "error", text: res.error || "Failed to cancel order." });
      }
    });
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center text-neutral-500 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
        <span className="text-sm">Loading order details...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-20 text-center space-y-4">
        <p style={{ color: "var(--admin-text-secondary)" }}>Order not found.</p>
        <Link
          href="/admin/orders"
          className="inline-block px-4 py-2 rounded-xl border text-xs font-semibold"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
            color: "var(--admin-text)",
          }}
        >
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const orderStatuses = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "PACKED",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "RETURN_REQUESTED",
    "RETURNED",
    "REFUNDED",
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="p-2 rounded-xl border transition-colors hover:border-neutral-600"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text-secondary)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight font-mono" style={{ color: "var(--admin-text)" }}>
                Order #{order.orderNumber}
              </h1>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  order.paymentStatus === "PAID"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {order.paymentStatus}
              </span>
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  order.orderStatus === "DELIVERED"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : order.orderStatus === "CANCELLED"
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : "bg-neutral-800 text-neutral-300"
                }`}
              >
                {order.orderStatus.replace(/_/g, " ")}
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Cancellation Button */}
        {order.orderStatus !== "CANCELLED" && (
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-semibold text-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <XCircle className="w-4 h-4" />
            <span>Cancel Order & Restore Stock</span>
          </button>
        )}
      </div>

      {msg && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            msg.type === "success"
              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
              : "bg-rose-500/10 border border-rose-500/20 text-rose-400"
          }`}
        >
          {msg.type === "success" ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Grid of Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Purchased items snapshot & Fulfillment Stage Updater */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchased Line Items */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center gap-2 border-b pb-3 text-sm font-bold" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              <ShoppingBag className="w-4 h-4 text-blue-400" />
              <span>Purchased Line Items ({order.items?.length || 0})</span>
            </div>

            <div className="divide-y divide-neutral-800">
              {order.items?.map((item: any, idx: number) => (
                <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-16 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-neutral-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: "var(--admin-text)" }}>
                        {item.productName}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>
                        {item.color} • Size <span className="font-bold" style={{ color: "var(--admin-text)" }}>{item.size}</span>
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">
                        SKU: {item.sku}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                    <p className="font-mono text-sm font-bold mt-0.5" style={{ color: "var(--admin-text)" }}>
                      {formatPrice(item.totalPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals Summary */}
            <div className="pt-4 border-t space-y-2 text-xs" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-secondary)" }}>
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo Discount</span>
                  <span className="font-mono">-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Fee ({order.deliveryZoneName || "Zone"})</span>
                <span className="font-mono">{formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t text-sm font-bold" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
                <span>Total Amount</span>
                <span className="font-mono text-amber-400">{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Fulfillment Status Updater */}
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center gap-2 border-b pb-3 text-sm font-bold" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              <Truck className="w-4 h-4 text-amber-400" />
              <span>Update Fulfillment Stage</span>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                    Order Stage
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                    style={{
                      backgroundColor: "var(--admin-input)",
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text)",
                    }}
                  >
                    {orderStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                    Courier / Tracking Reference
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. DHL-GH-98214"
                    className="w-full border rounded-xl px-3.5 py-2.5 text-xs placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500"
                    style={{
                      backgroundColor: "var(--admin-input)",
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text)",
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating Stage...</span>
                  </>
                ) : (
                  <span>Update Fulfillment Stage</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right 1 Col: Customer Contact, Address & Payment */}
        <div className="space-y-6">
          {/* Customer Profile */}
          <div
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center gap-2 border-b pb-2.5 text-xs font-bold uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>Customer Information</span>
            </div>
            <p className="font-bold text-sm" style={{ color: "var(--admin-text)" }}>
              {order.customer?.fullName}
            </p>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              {order.customer?.email}
            </p>
            <p className="text-xs font-mono" style={{ color: "var(--admin-text-secondary)" }}>
              {order.customer?.phone}
            </p>
            {order.customerId && (
              <div className="pt-2 border-t" style={{ borderColor: "var(--admin-border)" }}>
                <Link
                  href={`/admin/customers/${order.customerId}`}
                  className="text-xs font-semibold text-blue-400 hover:underline"
                >
                  View Full Profile →
                </Link>
              </div>
            )}
          </div>

          {/* Delivery Address */}
          <div
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center gap-2 border-b pb-2.5 text-xs font-bold uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>Delivery Address</span>
            </div>
            <p className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>
              {order.shippingAddress?.fullName} ({order.shippingAddress?.phone})
            </p>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              {order.shippingAddress?.area}, {order.shippingAddress?.city}
            </p>
            <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>
              Region: {order.shippingAddress?.region}
            </p>
            {order.shippingAddress?.street && (
              <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>
                Street: {order.shippingAddress?.street}
              </p>
            )}
            {order.shippingAddress?.landmark && (
              <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>
                Landmark: {order.shippingAddress?.landmark}
              </p>
            )}
          </div>

          {/* Payment Details */}
          <div
            className="rounded-2xl border p-5 space-y-3"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center gap-2 border-b pb-2.5 text-xs font-bold uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              <CreditCard className="w-3.5 h-3.5 text-amber-400" />
              <span>Payment Details</span>
            </div>
            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span style={{ color: "var(--admin-text-muted)" }}>Gateway:</span>
                <span className="font-semibold" style={{ color: "var(--admin-text)" }}>{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--admin-text-muted)" }}>Status:</span>
                <span className="font-semibold text-emerald-400">{order.paymentStatus}</span>
              </div>
              <div className="pt-2 border-t" style={{ borderColor: "var(--admin-border)" }}>
                <span className="block text-[10px]" style={{ color: "var(--admin-text-muted)" }}>Payment Reference:</span>
                <span className="font-mono text-[11px] break-all" style={{ color: "var(--admin-text)" }}>
                  {order.paymentReference || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setShowCancelModal(false)} />
          <div
            className="relative w-full max-w-md rounded-2xl border shadow-2xl p-6 z-10 space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <h2 className="text-base font-bold text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Order Cancellation</span>
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Cancelling Order #{order.orderNumber} will update its status to CANCELLED, automatically restore variant stock units to inventory, log an audit transaction, and dispatch customer notifications.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                Cancellation Reason
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Customer requested refund / Out of stock"
                className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                style={{
                  backgroundColor: "var(--admin-input)",
                  borderColor: "var(--admin-border)",
                  color: "var(--admin-text)",
                }}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 rounded-xl text-xs hover:text-white"
                style={{ color: "var(--admin-text-secondary)" }}
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={isPending}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>Confirm Cancellation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
