import React from "react";
import { getAdminAnalyticsAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import {
  BarChart3,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  CreditCard,
  Percent,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Users,
  Shirt,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentRange = resolvedParams.range || "30d";

  const res = await getAdminAnalyticsAction(currentRange);
  const data = res.data || {
    grossRevenue: 0,
    netRevenue: 0,
    discountsTotal: 0,
    deliveryFeesTotal: 0,
    aov: 0,
    totalOrders: 0,
    statusCounts: {},
    topProductsByRevenue: [],
    totalCustomers: 0,
    repeatRate: 0,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Deep Business Analytics
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Financial health, fulfillment performance, product turnover, and customer retention metrics.
          </p>
        </div>
      </div>

      {/* Financial Overview Grid (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Gross Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {formatPrice(data.grossRevenue)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Total customer checkout value</p>
        </div>

        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Net Merchandise Sales
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono text-blue-400 mt-1">
            {formatPrice(data.netRevenue)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Gross sales minus shipping fees</p>
        </div>

        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Average Order Value
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {formatPrice(data.aov)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Typical basket size per checkout</p>
        </div>

        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Total Discounts Absorbed
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono text-purple-400 mt-1">
            {formatPrice(data.discountsTotal)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Voucher and promo redemptions</p>
        </div>
      </div>

      {/* Operational Grids: Order Fulfillment & Top Revenue Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fulfillment Breakdown (6 Cols) */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: "var(--admin-text)" }}>
              <ShoppingBag className="w-4 h-4 text-blue-400" />
              <span>Order Fulfillment Status Breakdown</span>
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Distribution across {data.totalOrders} total order records
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Delivered</span>
              </div>
              <p className="text-xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                {data.statusCounts?.DELIVERED || 0}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-blue-400 text-xs font-bold mb-1">
                <Truck className="w-3.5 h-3.5" />
                <span>Shipped</span>
              </div>
              <p className="text-xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                {data.statusCounts?.SHIPPED || 0}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Processing</span>
              </div>
              <p className="text-xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                {data.statusCounts?.PROCESSING || 0}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-neutral-400 text-xs font-bold mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Pending</span>
              </div>
              <p className="text-xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                {data.statusCounts?.PENDING || 0}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold mb-1">
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancelled</span>
              </div>
              <p className="text-xl font-bold font-mono text-rose-400">
                {data.statusCounts?.CANCELLED || 0}
              </p>
            </div>

            <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-1.5 text-purple-400 text-xs font-bold mb-1">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Returns</span>
              </div>
              <p className="text-xl font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                {data.statusCounts?.RETURN_REQUESTED || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Top Products by Revenue (6 Cols) */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-base font-bold flex items-center gap-2" style={{ color: "var(--admin-text)" }}>
              <Shirt className="w-4 h-4 text-amber-400" />
              <span>Highest Revenue Generating Apparel</span>
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Top designs sorted by total sales volume
            </p>
          </div>

          {data.topProductsByRevenue.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              No product purchase data recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {data.topProductsByRevenue.map((p: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border flex items-center justify-between gap-4 text-xs"
                  style={{
                    backgroundColor: "var(--admin-bg)",
                    borderColor: "var(--admin-border)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-neutral-800 text-neutral-300 font-mono font-bold text-[11px] flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-bold" style={{ color: "var(--admin-text)" }}>{p.name}</p>
                      <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
                        {p.units} units purchased
                      </p>
                    </div>
                  </div>

                  <p className="font-mono font-bold text-emerald-400 text-sm">
                    {formatPrice(p.revenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
