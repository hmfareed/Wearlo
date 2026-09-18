import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { getOrderByIdAction } from "@/actions/order";
import { formatPrice } from "@/lib/utils";
import {
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Calendar,
  CreditCard,
  UserPlus,
  ArrowRight,
  Printer,
  ShoppingBag,
} from "lucide-react";

interface ConfirmationPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderConfirmationPage({ params }: ConfirmationPageProps) {
  const { id } = await params;
  const res = await getOrderByIdAction(id);

  if (!res.success || !res.data) {
    notFound();
  }

  const order = res.data;

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />

        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 md:py-16 w-full flex-1 space-y-8">
          {/* Top Success Banner */}
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center shadow-2xl shadow-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="text-xs uppercase tracking-widest text-amber-500 font-bold">
              Payment & Order Successful
            </p>
            <h1 className="text-2xl md:text-4xl font-extrabold text-white">
              Thank You for Your Order
            </h1>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              We have received your order <span className="text-white font-mono font-bold">#{order.orderNumber}</span>. A confirmation receipt has been sent to{" "}
              <span className="text-neutral-200 font-medium">{order.customer.email}</span>.
            </p>
          </div>

          {/* Key Order Meta Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-850 text-xs">
            <div>
              <span className="text-neutral-500 block text-[10px] uppercase font-bold">Order Number</span>
              <span className="font-mono font-bold text-white text-sm">#{order.orderNumber}</span>
            </div>
            <div>
              <span className="text-neutral-500 block text-[10px] uppercase font-bold">Status</span>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400">
                {order.orderStatus}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block text-[10px] uppercase font-bold">Payment</span>
              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                {order.paymentStatus}
              </span>
            </div>
            <div>
              <span className="text-neutral-500 block text-[10px] uppercase font-bold">Est. Turnaround</span>
              <span className="text-neutral-300 font-medium">{order.deliveryZoneName || "2-3 business days"}</span>
            </div>
          </div>

          {/* Two-Column Grid: Garments + Shipping */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Garments List */}
            <div className="md:col-span-7 rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                <Package className="w-4 h-4" />
                <span>Purchased Items ({order.items.length})</span>
              </h2>

              <div className="divide-y divide-neutral-800">
                {order.items.map((item: any, idx: number) => (
                  <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-16 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <ShoppingBag className="w-5 h-5 text-neutral-700" />
                        )}
                      </div>
                      <div className="text-xs">
                        <p className="font-bold text-white">{item.productName}</p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {item.color} • Size <span className="text-white font-bold">{item.size}</span>
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-white">
                      {formatPrice(item.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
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
                  <span>Delivery ({order.deliveryZoneName})</span>
                  <span className="font-mono text-white">{formatPrice(order.deliveryFee)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-neutral-850 text-sm font-bold text-white">
                  <span>Total Paid</span>
                  <span className="font-mono text-amber-400 text-base">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Delivery & Customer Info */}
            <div className="md:col-span-5 space-y-6">
              <div className="rounded-3xl border border-neutral-850 bg-neutral-900/60 p-6 space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>Delivery Address</span>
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
                    <span className="font-bold text-neutral-300 block mb-1">Order Notes / GPS:</span>
                    <span>{order.notes}</span>
                  </div>
                )}
              </div>

              {/* Guest Register Callout */}
              {!order.customerId && (
                <div className="rounded-3xl border border-amber-500/30 bg-amber-500/5 p-6 space-y-3">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                    <UserPlus className="w-4 h-4" />
                    <span>Create an Account</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Save your address for future purchases, track real-time dispatch progress, and access your order history with one click.
                  </p>
                  <Link
                    href={`/auth/register?email=${encodeURIComponent(order.customer.email)}&name=${encodeURIComponent(order.customer.fullName)}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all"
                  >
                    <span>Create Wearlo Account</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Footer CTAs */}
          <div className="pt-6 border-t border-neutral-850 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link
              href={`/track-order?orderNumber=${order.orderNumber}&contact=${encodeURIComponent(order.customer.email)}`}
              className="w-full sm:w-auto px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-bold text-white flex items-center justify-center gap-2 transition-colors"
            >
              <Truck className="w-4 h-4 text-amber-400" />
              <span>Track Order Status</span>
            </Link>

            <Link
              href="/shop"
              className="w-full sm:w-auto px-8 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold shadow-lg shadow-amber-500/10 flex items-center justify-center transition-all"
            >
              Continue Shopping
            </Link>
          </div>
        </main>
      </div>
    </CartProvider>
  );
}
