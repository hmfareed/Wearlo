"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider, useCart } from "@/context/CartContext";
import { validateCouponAction } from "@/actions/coupon";
import { formatPrice } from "@/lib/utils";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Tag,
} from "lucide-react";

function CartPageContent() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setApplyingCoupon(true);
    setCouponMsg(null);

    const res = await validateCouponAction(couponCode, subtotal);
    if (res.success && res.data) {
      setDiscount(res.data.discount);
      setCouponMsg({ type: "success", text: res.message || "Promo applied!" });
    } else {
      setDiscount(0);
      setCouponMsg({ type: "error", text: res.error || "Invalid promo code." });
    }
    setApplyingCoupon(false);
  };

  const finalSubtotal = Math.max(0, subtotal - discount);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full flex-1">
      <div className="border-b border-neutral-850 pb-6 mb-8">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
          Your Shopping Bag
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Review selected garments and sizes before proceeding to delivery and Paystack checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center space-y-4 rounded-3xl border border-neutral-850 bg-neutral-900/50 p-8 max-w-lg mx-auto">
          <ShoppingBag className="w-12 h-12 text-neutral-700 mx-auto" />
          <h2 className="text-lg font-bold text-white">Your bag is currently empty</h2>
          <p className="text-xs text-neutral-400 max-w-xs mx-auto">
            Explore our new season drop to discover heavyweight tees, hoodies, and streetwear essentials.
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-lg shadow-amber-500/10"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="divide-y divide-neutral-800 rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6">
              {items.map((item) => (
                <div key={item.variantId} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-20 rounded-2xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-neutral-700" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.productName}</h3>
                      <p className="text-xs text-neutral-400 mt-0.5">
                        {item.color} • Size <span className="font-bold text-white">{item.size}</span>
                      </p>
                      <p className="font-mono text-xs font-bold text-amber-400 mt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        className="p-1.5 text-neutral-400 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono font-bold text-xs text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        className="p-1.5 text-neutral-400 hover:text-white"
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="p-2 text-neutral-500 hover:text-rose-400 transition-colors"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary & Coupon */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-6">
              <h2 className="text-base font-bold text-white border-b border-neutral-850 pb-3">
                Order Summary
              </h2>

              {/* Promo Code Input */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Promo Code / Voucher
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. WELCOME10"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white font-mono uppercase placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={applyingCoupon}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p
                    className={`text-[11px] font-semibold mt-1 ${
                      couponMsg.type === "success" ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {couponMsg.text}
                  </p>
                )}
              </form>

              {/* Price breakdown */}
              <div className="space-y-2.5 pt-4 border-t border-neutral-850 text-xs text-neutral-300">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Discount</span>
                    <span className="font-mono">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Delivery</span>
                  <span className="text-neutral-400 italic">Calculated at checkout</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-850 text-sm font-bold text-white">
                  <span>Total Amount</span>
                  <span className="font-mono text-amber-400 text-base">
                    {formatPrice(finalSubtotal)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-xl shadow-amber-500/10 cursor-pointer block text-center"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-2xl bg-neutral-900/40 border border-neutral-850 text-xs text-neutral-400">
              <ShieldCheck className="w-5 h-5 text-amber-500 shrink-0" />
              <span>
                Encrypted and secured via Paystack Payments. Mobile Money & Cards accepted.
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function CartPage() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />
        <CartPageContent />
      </div>
    </CartProvider>
  );
}
