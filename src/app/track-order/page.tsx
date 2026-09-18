"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { trackOrderAction } from "@/actions/order";
import { formatPrice } from "@/lib/utils";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  Loader2,
  Check,
  XCircle,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";

const TIMELINE_STEPS = [
  { key: "PENDING", label: "Order Placed", desc: "Order details received" },
  { key: "CONFIRMED", label: "Payment Confirmed", desc: "Payment verified via Paystack" },
  { key: "PROCESSING", label: "Being Prepared", desc: "Items picked and quality checked" },
  { key: "PACKED", label: "Packed", desc: "Ready for courier dispatch" },
  { key: "SHIPPED", label: "Shipped", desc: "Dispatched to regional hub" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", desc: "Courier en route to address" },
  { key: "DELIVERED", label: "Delivered", desc: "Successfully delivered" },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get("orderNumber") || "";
  const initialContact = searchParams.get("contact") || "";

  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [contact, setContact] = useState(initialContact);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any | null>(null);

  const handleTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber.trim() || !contact.trim()) {
      setError("Please provide both the order number and your contact email or phone.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await trackOrderAction(orderNumber, contact);
    if (res.success && res.data) {
      setOrder(res.data);
    } else {
      setOrder(null);
      setError(res.error || "No matching order found. Please check your details.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (initialOrderNumber && initialContact) {
      handleTrack();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderNumber, initialContact]);

  // Determine current step index in timeline
  const getStepStatus = (stepKey: string, currentStatus: string) => {
    const statusOrder = [
      "PENDING",
      "CONFIRMED",
      "PROCESSING",
      "PACKED",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
    ];

    const currentIdx = statusOrder.indexOf(currentStatus);
    const stepIdx = statusOrder.indexOf(stepKey);

    if (currentIdx === -1) return "pending";
    if (currentIdx > stepIdx) return "completed";
    if (currentIdx === stepIdx) return "current";
    return "upcoming";
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-16 w-full flex-1 space-y-10">
      {/* Page Header */}
      <div className="text-center space-y-2">
        <p className="text-xs uppercase tracking-widest text-amber-500 font-bold">
          Live Dispatch & Delivery
        </p>
        <h1 className="text-2xl md:text-4xl font-extrabold text-white">
          Track Your Order
        </h1>
        <p className="text-xs text-neutral-400 max-w-md mx-auto">
          Enter your Wearlo Order Number and the phone or email used during checkout to monitor dispatch progress in real-time.
        </p>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={handleTrack}
        className="p-6 rounded-3xl bg-neutral-900/70 border border-neutral-850 shadow-2xl space-y-4 max-w-xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <label className="block text-neutral-400 font-semibold">
              Order Number
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="e.g. WL-102938"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-neutral-400 font-semibold">
              Email or Phone
            </label>
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. 0241234567 or email"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer disabled:opacity-50 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Locating Order...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Track Order</span>
            </>
          )}
        </button>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Result Order Details & Timeline */}
      {order && (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Status Header */}
          <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-500 font-bold block">
                Tracking Order
              </span>
              <h2 className="text-xl font-extrabold text-white mt-0.5">
                #{order.orderNumber}
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Placed on {new Date(order.createdAt).toLocaleDateString("en-GB", { dateStyle: "long" })}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  order.orderStatus === "CANCELLED"
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : order.orderStatus === "DELIVERED"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {order.orderStatus.replace(/_/g, " ")}
              </span>

              {order.trackingNumber && (
                <span className="text-xs font-mono text-neutral-300 bg-neutral-950 px-3 py-1 rounded-full border border-neutral-800">
                  Waybill: {order.trackingNumber}
                </span>
              )}
            </div>
          </div>

          {/* Cancellation Alert if Cancelled */}
          {order.orderStatus === "CANCELLED" && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-3">
              <XCircle className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-bold">This order has been cancelled.</p>
                <p className="text-rose-300 text-[11px] mt-0.5">
                  Reserved stock has been restored. If you require further assistance, please contact support.
                </p>
              </div>
            </div>
          )}

          {/* Return Alert if Return Requested */}
          {order.orderStatus === "RETURN_REQUESTED" && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-center gap-3">
              <RotateCcw className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-bold">Return Request Under Review</p>
                <p className="text-amber-300 text-[11px] mt-0.5">
                  Our operations team is evaluating your return request. We will reach out to you shortly.
                </p>
              </div>
            </div>
          )}

          {/* Visual Order Timeline (for active orders) */}
          {order.orderStatus !== "CANCELLED" && (
            <div className="p-8 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-500">
                Delivery Progress
              </h3>

              <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
                {TIMELINE_STEPS.map((step, idx) => {
                  const status = getStepStatus(step.key, order.orderStatus);
                  return (
                    <div key={idx} className="relative flex items-start gap-4">
                      {/* Step Indicator Dot */}
                      <div
                        className={`absolute -left-6 sm:-left-8 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                          status === "completed"
                            ? "bg-emerald-500 text-neutral-950 ring-4 ring-emerald-500/20"
                            : status === "current"
                            ? "bg-amber-500 text-neutral-950 ring-4 ring-amber-500/20 animate-pulse"
                            : "bg-neutral-800 text-neutral-500"
                        }`}
                      >
                        {status === "completed" ? (
                          <Check className="w-3 h-3 stroke-[3]" />
                        ) : (
                          idx + 1
                        )}
                      </div>

                      {/* Content */}
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            status === "current"
                              ? "text-amber-400"
                              : status === "completed"
                              ? "text-white"
                              : "text-neutral-500"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Shipping Details & Line Items */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                <span>Destination Address</span>
              </h3>
              <div className="text-xs space-y-1 text-neutral-300">
                <p className="font-bold text-white">{order.shippingAddress.fullName}</p>
                <p className="font-mono text-neutral-400">{order.shippingAddress.phone}</p>
                <p>
                  {order.shippingAddress.area}, {order.shippingAddress.city}
                </p>
                <p className="text-neutral-400">{order.shippingAddress.region} Region, Ghana</p>
                {order.shippingAddress.landmark && (
                  <p className="text-neutral-400 italic">Landmark: {order.shippingAddress.landmark}</p>
                )}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-500" />
                <span>Delivery Zone</span>
              </h3>
              <div className="text-xs space-y-1 text-neutral-300">
                <p className="font-bold text-white">{order.deliveryZoneName}</p>
                <p className="text-neutral-400">
                  Delivery Fee: <span className="font-mono text-white">{formatPrice(order.deliveryFee)}</span>
                </p>
                <p className="text-neutral-400">
                  Total Order Value:{" "}
                  <span className="font-mono font-bold text-amber-400">{formatPrice(order.total)}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function TrackOrderPage() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />
        <Suspense
          fallback={
            <div className="min-h-[50vh] flex items-center justify-center text-xs text-neutral-400">
              Loading tracking information...
            </div>
          }
        >
          <TrackOrderContent />
        </Suspense>
      </div>
    </CartProvider>
  );
}
