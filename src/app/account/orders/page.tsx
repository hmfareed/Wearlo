"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getCustomerOrdersAction } from "@/actions/order";
import { formatPrice } from "@/lib/utils";
import {
  ShoppingBag,
  Package,
  Truck,
  ArrowRight,
  Loader2,
  Calendar,
  ExternalLink,
} from "lucide-react";

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await getCustomerOrdersAction();
        if (res.success && res.data) {
          setOrders(res.data);
        }
      } catch (err) {
        console.error("Failed to load customer orders:", err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "ACTIVE")
      return !["DELIVERED", "CANCELLED", "REFUNDED"].includes(o.orderStatus);
    if (statusFilter === "DELIVERED") return o.orderStatus === "DELIVERED";
    if (statusFilter === "CANCELLED")
      return ["CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"].includes(o.orderStatus);
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-850 pb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
            Purchase History
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
            My Orders ({orders.length})
          </h1>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-900 border border-neutral-800 text-xs">
          {["ALL", "ACTIVE", "DELIVERED", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-white text-neutral-950 shadow-sm"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-16 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
          <span>Retrieving your orders...</span>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-neutral-900/40 border border-neutral-850 space-y-4">
          <ShoppingBag className="w-10 h-10 text-neutral-700 mx-auto" />
          <h2 className="text-base font-bold text-white">No orders found</h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            {statusFilter === "ALL"
              ? "You haven't placed any orders yet. Discover our latest collections now."
              : `No orders matching filter '${statusFilter}'.`}
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => (
            <div
              key={ord._id}
              className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-800 transition-all space-y-4"
            >
              {/* Order Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-850/80 pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-extrabold text-white">
                    #{ord.orderNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      ord.orderStatus === "DELIVERED"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : ord.orderStatus === "CANCELLED"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {ord.orderStatus.replace(/_/g, " ")}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>
                    {new Date(ord.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Items Thumbnails & Breakdown */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto py-1">
                  {ord.items.map((it: any, i: number) => (
                    <div
                      key={i}
                      className="w-14 h-16 rounded-xl bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center relative group"
                      title={`${it.productName} (${it.size}, ${it.color})`}
                    >
                      {it.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={it.image}
                          alt={it.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-neutral-700" />
                      )}
                      <span className="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[9px] font-mono font-bold text-white">
                        ×{it.quantity}
                      </span>
                    </div>
                  ))}
                  <div className="text-xs text-neutral-400 pl-2">
                    <p className="font-bold text-white">
                      {ord.items.length} {ord.items.length === 1 ? "Item" : "Items"}
                    </p>
                    <p className="text-[11px] text-neutral-400">{ord.deliveryZoneName}</p>
                  </div>
                </div>

                {/* Total & Action */}
                <div className="flex items-center justify-between sm:justify-end gap-6 pt-2 sm:pt-0">
                  <div className="text-right">
                    <span className="text-[10px] text-neutral-400 uppercase font-bold block">
                      Total
                    </span>
                    <span className="font-mono text-base font-extrabold text-amber-400">
                      {formatPrice(ord.total)}
                    </span>
                  </div>

                  <Link
                    href={`/account/orders/${ord._id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
