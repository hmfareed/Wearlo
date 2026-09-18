import React from "react";
import Link from "next/link";
import { getDashboardStatsAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import {
  DollarSign,
  ShoppingBag,
  Shirt,
  Users,
  AlertTriangle,
  ArrowUpRight,
  PlusCircle,
  Clock,
  CheckCircle2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const res = await getDashboardStatsAction();
  const stats = res.data || {
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    recentOrders: [],
    lowStockVariants: [],
  };

  return (
    <div className="space-y-8">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Store Overview
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time sales performance, inventory alerts, and recent fulfillment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-all shadow-lg shadow-amber-500/10"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Product</span>
          </Link>
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 font-medium text-xs transition-all"
          >
            <span>Categories</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {formatPrice(stats.totalRevenue)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Verified Paystack transactions</p>
        </div>

        {/* Total Orders */}
        <div className="p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Orders Placed
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {stats.totalOrders}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Lifetime customer purchases</p>
        </div>

        {/* Active Products */}
        <div className="p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Catalog Items
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Shirt className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {stats.totalProducts}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Active apparel designs</p>
        </div>

        {/* Registered Customers */}
        <div className="p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800/80">
          <div className="flex items-center justify-between text-neutral-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Customers
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-white">
            {stats.totalCustomers}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Accounts registered</p>
        </div>
      </div>

      {/* Main Dual Grid: Recent Orders & Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders (2 Columns) */}
        <div className="lg:col-span-2 rounded-2xl bg-neutral-900/70 border border-neutral-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-white">Recent Orders</h2>
                <p className="text-xs text-neutral-400">Latest customer transactions</p>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {stats.recentOrders.length === 0 ? (
              <div className="py-12 text-center text-neutral-500 text-xs">
                <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No customer orders placed yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Order</th>
                      <th className="pb-3 font-semibold">Customer</th>
                      <th className="pb-3 font-semibold">Total</th>
                      <th className="pb-3 font-semibold">Payment</th>
                      <th className="pb-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60">
                    {stats.recentOrders.map((order: any) => (
                      <tr key={order._id} className="hover:bg-neutral-850/50">
                        <td className="py-3 font-mono font-semibold text-white">
                          #{order.orderNumber}
                        </td>
                        <td className="py-3 text-neutral-300">
                          {order.customer?.fullName || "Guest"}
                        </td>
                        <td className="py-3 font-semibold text-white">
                          {formatPrice(order.total)}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                              order.paymentStatus === "PAID"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className="text-neutral-300 capitalize">
                            {order.orderStatus.toLowerCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts (1 Column) */}
        <div className="rounded-2xl bg-neutral-900/70 border border-neutral-800 p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-3.5 h-3.5" />
              </div>
              <h2 className="text-base font-bold text-white">Low Stock Alerts</h2>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats.lowStockVariants.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 text-xs">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500/40" />
              <p>All items healthy. No low-stock variants.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.lowStockVariants.map((v: any) => (
                <div
                  key={v._id}
                  className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80 flex items-center justify-between gap-3"
                >
                  <div className="truncate">
                    <p className="text-xs font-semibold text-white truncate">
                      {v.productId?.name || "Product"}
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {v.color} • Size {v.size}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                        v.stock === 0
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {v.stock === 0 ? "Out of Stock" : `${v.stock} left`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
