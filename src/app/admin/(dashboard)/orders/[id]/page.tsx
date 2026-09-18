"use client";

import React, { useState, useEffect, useTransition, use } from "react";
import Link from "next/link";
import { getOrderDetailsAction, updateOrderStatusAction } from "@/actions/admin";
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
        <p className="text-neutral-400">Order not found.</p>
        <Link
          href="/admin/orders"
          className="inline-block px-4 py-2 rounded-xl bg-neutral-800 text-white text-xs font-semibold"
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
      <div className="flex items-center gap-3">
        <Link
          href="/admin/orders"
          className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-white font-mono">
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
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Placed on {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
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
        {/* Left 2 Cols: Items snapshot & Status updater */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchased Line Items */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 text-sm font-bold text-white">
              <ShoppingBag className="w-4 h-4 text-amber-500" />
              <span>Purchased Line Items ({order.items.length})</span>
            </div>

            <div className="divide-y divide-neutral-800">
              {order.items.map((item: any, idx: number) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-16 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-neutral-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-white text-sm">{item.productName}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        {item.color} • Size{" "}
                        <span className="font-bold text-white">{item.size}</span>
                      </p>
                      <p className="text-[11px] font-mono text-neutral-500">
                        SKU: {item.sku}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-xs font-semibold text-neutral-300">
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                    <p className="font-mono text-sm font-bold text-white mt-0.5">
                      {formatPrice(item.totalPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals Summary */}
            <div className="pt-4 border-t border-neutral-800 space-y-1.5 text-xs text-neutral-300">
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
                <span>Delivery Fee ({order.deliveryZoneName})</span>
                <span className="font-mono">{formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-neutral-800 text-sm font-bold text-white">
                <span>Total Amount</span>
                <span className="font-mono text-amber-400">
                  {formatPrice(order.total)}
                </span>
              </div>
            </div>
          </div>

          {/* Fulfillment Status Updater */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 text-sm font-bold text-white">
              <Truck className="w-4 h-4 text-amber-500" />
              <span>Update Fulfillment Status</span>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Order Stage
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    {orderStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Courier / Tracking Number
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. DHL-GH-98214"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating Stage...</span>
                  </>
                ) : (
                  <span>Update Order Status</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right 1 Col: Customer info, Address & Payment */}
        <div className="space-y-6">
          {/* Customer Profile */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-2.5 text-xs font-bold text-white uppercase tracking-wider">
              <User className="w-3.5 h-3.5 text-amber-500" />
              <span>Customer Information</span>
            </div>
            <p className="font-bold text-sm text-white">{order.customer?.fullName}</p>
            <p className="text-xs text-neutral-300">{order.customer?.email}</p>
            <p className="text-xs text-neutral-300 font-mono">{order.customer?.phone}</p>
          </div>

          {/* Shipping Address */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-2.5 text-xs font-bold text-white uppercase tracking-wider">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span>Delivery Address</span>
            </div>
            <p className="text-xs font-bold text-neutral-200">
              {order.shippingAddress?.fullName} ({order.shippingAddress?.phone})
            </p>
            <p className="text-xs text-neutral-300">
              {order.shippingAddress?.area}, {order.shippingAddress?.city}
            </p>
            <p className="text-xs text-neutral-400">
              Region: {order.shippingAddress?.region}
            </p>
            {order.shippingAddress?.street && (
              <p className="text-xs text-neutral-400">
                Street: {order.shippingAddress?.street}
              </p>
            )}
            {order.shippingAddress?.landmark && (
              <p className="text-xs text-neutral-400">
                Landmark: {order.shippingAddress?.landmark}
              </p>
            )}
          </div>

          {/* Payment Details */}
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-2.5 text-xs font-bold text-white uppercase tracking-wider">
              <CreditCard className="w-3.5 h-3.5 text-amber-500" />
              <span>Payment Details</span>
            </div>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-400">Gateway:</span>
                <span className="font-semibold text-white">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-400">Status:</span>
                <span className="font-semibold text-emerald-400">
                  {order.paymentStatus}
                </span>
              </div>
              <div className="pt-2 border-t border-neutral-800">
                <span className="text-neutral-400 block text-[10px]">Reference:</span>
                <span className="font-mono text-[11px] text-neutral-300 break-all">
                  {order.paymentReference || "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
