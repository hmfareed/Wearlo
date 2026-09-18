"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider, useCart } from "@/context/CartContext";
import { getDeliveryZonesAction } from "@/actions/delivery";
import { validateCouponAction } from "@/actions/coupon";
import { createOrderAction } from "@/actions/order";
import { getCurrentUserAction } from "@/actions/auth";
import { formatPrice } from "@/lib/utils";
import {
  MapPin,
  Truck,
  CreditCard,
  Tag,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Navigation,
  ArrowLeft,
  Lock,
} from "lucide-react";

const GHANA_REGIONS = [
  "Greater Accra",
  "Ashanti",
  "Western",
  "Central",
  "Eastern",
  "Northern",
  "Volta",
  "Upper East",
  "Upper West",
  "Bono",
  "Bono East",
  "Ahafo",
  "Oti",
  "Savannah",
  "North East",
  "Western North",
];

function CheckoutContent() {
  const { items, subtotal, clearCart } = useCart();

  // State
  const [zones, setZones] = useState<any[]>([]);
  const [loadingZones, setLoadingZones] = useState(true);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");

  // Customer Contact
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Delivery Address
  const [region, setRegion] = useState("Greater Accra");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [notes, setNotes] = useState("");

  // Coupon
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Load Zones & Auth User on mount
  useEffect(() => {
    async function loadData() {
      try {
        const [zonesRes, userRes] = await Promise.all([
          getDeliveryZonesAction(),
          getCurrentUserAction(),
        ]);

        if (zonesRes.success && zonesRes.data) {
          setZones(zonesRes.data);
          if (zonesRes.data.length > 0) {
            setSelectedZoneId(zonesRes.data[0]._id);
          }
        }

        if (userRes.success && userRes.data) {
          const user = userRes.data;
          setFullName(user.name || "");
          setEmail(user.email || "");
          setPhone(user.phone || "");

          // If user has saved addresses, prefill default
          if (user.addresses && user.addresses.length > 0) {
            const defAddr = user.addresses.find((a: any) => a.isDefault) || user.addresses[0];
            if (defAddr) {
              setRegion(defAddr.region || "Greater Accra");
              setCity(defAddr.city || "");
              setArea(defAddr.area || "");
              setStreet(defAddr.street || "");
              setLandmark(defAddr.landmark || "");
            }
          }
        }
      } catch (err) {
        console.error("Failed to load initial checkout data:", err);
      } finally {
        setLoadingZones(false);
      }
    }

    loadData();
  }, []);

  // GPS Location handler
  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setGettingLocation(false);
      },
      (err) => {
        console.error("Geolocation error:", err);
        setGettingLocation(false);
        alert("Could not retrieve your location. Please ensure location services are allowed.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Coupon handling
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponMessage(null);

    const res = await validateCouponAction(couponCode, subtotal);
    if (res.success && res.data) {
      setDiscount(res.data.discount);
      setAppliedCoupon(res.data.code);
      setCouponMessage({ type: "success", text: res.message || "Promo applied!" });
    } else {
      setDiscount(0);
      setAppliedCoupon(null);
      setCouponMessage({ type: "error", text: res.error || "Invalid promo code." });
    }
    setCouponLoading(false);
  };

  // Selected Zone fee
  const selectedZone = zones.find((z) => z._id === selectedZoneId);
  const deliveryFee = selectedZone ? selectedZone.fee : 0;
  const totalAmount = Math.max(0, subtotal + deliveryFee - discount);

  // Submit order & redirect to Paystack
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError("Your cart is empty.");
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setFormError("Please provide your full name, email, and phone number.");
      return;
    }

    if (!region || !city.trim() || !area.trim()) {
      setFormError("Please fill in your delivery Region, City, and Area.");
      return;
    }

    if (!selectedZoneId) {
      setFormError("Please select a delivery zone.");
      return;
    }

    setIsSubmitting(true);

    try {
      const fullNotes = [
        notes.trim(),
        gpsLocation ? `GPS: ${gpsLocation.lat.toFixed(6)}, ${gpsLocation.lng.toFixed(6)}` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      const result = await createOrderAction({
        customer: {
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
        },
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          region: region.trim(),
          city: city.trim(),
          area: area.trim(),
          street: street.trim() || undefined,
          landmark: landmark.trim() || undefined,
        },
        deliveryZoneId: selectedZoneId,
        items: items.map((it) => ({
          variantId: it.variantId,
          quantity: it.quantity,
        })),
        couponCode: appliedCoupon || undefined,
        notes: fullNotes || undefined,
      });

      if (!result.success || !result.data) {
        setFormError(result.error || "Failed to initiate order. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Clear local cart
      clearCart();

      // Redirect to Paystack secure checkout URL
      window.location.href = result.data.authorizationUrl;
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">Your bag is empty</h1>
        <p className="text-xs text-neutral-400">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-block px-6 py-3 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs"
        >
          Explore Catalog
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full flex-1">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-850 pb-6 mb-8">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to bag</span>
          </Link>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Secure Checkout
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full font-semibold">
          <Lock className="w-3.5 h-3.5" />
          <span>Paystack Encrypted</span>
        </div>
      </div>

      {formError && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-400 text-xs font-medium">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Columns: Contact + Address + Zone */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Customer Contact Details */}
          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-mono">
                  1
                </span>
                Customer Information
              </h2>
              <span className="text-[11px] text-neutral-400">Guest or Account Checkout</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Full Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Kwame Mensah"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Email Address <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="kwame@example.com"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-neutral-400">Order receipts are sent here</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Phone Number <span className="text-rose-400">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="024 123 4567"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-neutral-400">For courier delivery dispatch</span>
              </div>
            </div>
          </div>

          {/* 2. Delivery Address */}
          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-mono">
                  2
                </span>
                Delivery Address
              </h2>

              <button
                type="button"
                onClick={handleCaptureLocation}
                disabled={gettingLocation}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-full border border-amber-500/20 transition-colors cursor-pointer"
              >
                {gettingLocation ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Navigation className="w-3 h-3" />
                )}
                <span>
                  {gpsLocation ? "GPS Attached ✓" : "Use My Current Location"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Region <span className="text-rose-400">*</span>
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-500"
                >
                  {GHANA_REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  City / Town <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Accra, Kumasi, Tema"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Area / Neighborhood <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. East Legon, Osu, Spintex"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Street / House Number
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. 14 Boundary Road"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Prominent Landmark / Drop-off Instructions
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Opposite Shell Filling Station, Blue Gate"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-neutral-400 font-semibold">
                  Order Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions for our packaging or courier team..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Delivery Zone Selection */}
          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[10px] font-mono">
                3
              </span>
              Delivery Zone & Shipping Method
            </h2>

            {loadingZones ? (
              <div className="flex items-center gap-2 text-xs text-neutral-400 py-3">
                <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                <span>Loading available delivery zones...</span>
              </div>
            ) : zones.length === 0 ? (
              <p className="text-xs text-rose-400">
                No active delivery zones available. Please contact support.
              </p>
            ) : (
              <div className="space-y-3">
                {zones.map((z) => {
                  const isSelected = selectedZoneId === z._id;
                  return (
                    <label
                      key={z._id}
                      onClick={() => setSelectedZoneId(z._id)}
                      className={`block p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? "border-amber-500 bg-amber-500/5 text-white shadow-md shadow-amber-500/5"
                          : "border-neutral-800 bg-neutral-950/50 hover:border-neutral-700 text-neutral-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="deliveryZone"
                            checked={isSelected}
                            onChange={() => setSelectedZoneId(z._id)}
                            className="accent-amber-500 w-4 h-4 cursor-pointer"
                          />
                          <div>
                            <p className="text-xs font-bold text-white">{z.name}</p>
                            <p className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
                              <Truck className="w-3 h-3 text-amber-400" />
                              <span>Estimated: {z.estimatedDays || "2-3 business days"}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono text-sm font-bold text-white">
                            {formatPrice(z.fee)}
                          </span>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary & Paystack Action */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-6 sticky top-24">
            <h2 className="text-base font-bold text-white border-b border-neutral-850 pb-3">
              Order Summary ({items.length} {items.length === 1 ? "item" : "items"})
            </h2>

            {/* Garments snapshot */}
            <div className="max-h-60 overflow-y-auto divide-y divide-neutral-800/80 pr-1 space-y-3">
              {items.map((item) => (
                <div key={item.variantId} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                      ) : (
                        <Tag className="w-4 h-4 text-neutral-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-white line-clamp-1">{item.productName}</p>
                      <p className="text-[11px] text-neutral-400">
                        {item.color} • Size {item.size} • Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-white shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Voucher input */}
            <div className="pt-4 border-t border-neutral-850 space-y-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                Promo Code / Voucher
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10"
                  className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  {couponLoading ? "..." : "Apply"}
                </button>
              </div>

              {couponMessage && (
                <p
                  className={`text-[11px] font-semibold ${
                    couponMessage.type === "success" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {couponMessage.text}
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-neutral-850 space-y-2 text-xs text-neutral-300">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono text-white">{formatPrice(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Coupon Discount</span>
                  <span className="font-mono">-{formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery Fee ({selectedZone?.name || "Zone"})</span>
                <span className="font-mono text-white">{formatPrice(deliveryFee)}</span>
              </div>

              <div className="flex justify-between pt-3 border-t border-neutral-850 text-sm font-bold text-white">
                <span>Total Due</span>
                <span className="font-mono text-amber-400 text-lg">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            {/* Submit CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Redirecting to Paystack...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Pay with Paystack ({formatPrice(totalAmount)})</span>
                </>
              )}
            </button>

            <div className="space-y-2 text-[11px] text-neutral-400 border-t border-neutral-850 pt-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Supports MTN Mobile Money, Telecel Cash, AT Money, & Cards</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Zero-risk atomic stock reservation prevents overselling</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />
        <CheckoutContent />
      </div>
    </CartProvider>
  );
}
