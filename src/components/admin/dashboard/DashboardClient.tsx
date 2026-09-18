"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import type { DashboardStatsData } from "@/actions/admin";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronDown,
  Plus,
  Ticket,
  FolderPlus,
  BarChart2,
  AlertTriangle,
  MoreVertical,
  ExternalLink,
  Sparkles,
  Shirt,
  Star,
  RotateCcw,
  CheckCircle2,
  Clock,
  RefreshCw,
} from "lucide-react";

interface DashboardClientProps {
  initialStats: DashboardStatsData;
  initialRange?: string;
}

export function DashboardClient({ initialStats, initialRange = "7d" }: DashboardClientProps) {
  const router = useRouter();
  const [selectedRange, setSelectedRange] = useState(initialRange);
  const [chartMetric, setChartMetric] = useState<"revenue" | "orders" | "customers">("revenue");
  const [activeOrderActionId, setActiveOrderActionId] = useState<string | null>(null);

  // Compute date span string dynamically
  const now = new Date();
  let days = 7;
  if (selectedRange === "today") days = 1;
  else if (selectedRange === "yesterday") days = 2;
  else if (selectedRange === "30d") days = 30;
  else if (selectedRange === "month") days = now.getDate();
  else if (selectedRange === "year") days = 365;

  const startDate = new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
  const formatDateSpan = (start: Date, end: Date) => {
    const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
    return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString("en-US", opts)}`;
  };
  const dateSpanStr = formatDateSpan(startDate, now);

  const handleRangeChange = (val: string) => {
    setSelectedRange(val);
    router.push(`/admin?range=${val}`);
  };

  const salesData = initialStats.salesOverview || [];

  // Chart scaling calculations
  const values = salesData.map((d) =>
    chartMetric === "revenue" ? d.revenue : chartMetric === "orders" ? d.orders : d.customers
  );
  const rawMax = Math.max(...values, 0);
  const maxValue = rawMax === 0 ? (chartMetric === "revenue" ? 5000 : 10) : Math.ceil(rawMax * 1.2);

  // SVG dimensions for responsive chart
  const chartHeight = 220;
  const chartWidth = 600;
  const paddingX = 40;
  const paddingY = 20;

  const points = salesData.map((d, idx) => {
    const x =
      salesData.length <= 1
        ? chartWidth / 2
        : paddingX + (idx / (salesData.length - 1)) * (chartWidth - paddingX * 2);
    const val = chartMetric === "revenue" ? d.revenue : chartMetric === "orders" ? d.orders : d.customers;
    const y = chartHeight - paddingY - (val / maxValue) * (chartHeight - paddingY * 2);
    return { x, y, val, label: d.label };
  });

  const pathD =
    points.length > 0
      ? points.reduce((acc, pt, i) => (i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`), "")
      : "";

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x},${chartHeight - paddingY} L ${points[0].x},${chartHeight - paddingY} Z`
      : "";

  return (
    <div className="space-y-6">
      {/* Top Greeting & Date Range Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Dashboard
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Welcome back, Admin! Here&apos;s what&apos;s happening with your store today.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          {/* Range Dropdown */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <select
              value={selectedRange}
              onChange={(e) => handleRangeChange(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer pr-1 text-xs"
              style={{ color: "var(--admin-text)" }}
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="month">This month</option>
              <option value="year">This year</option>
            </select>
          </div>

          {/* Date Range Badge */}
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text-secondary)",
            }}
          >
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            <span className="font-mono text-[11px]">{dateSpanStr}</span>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards from Reference UI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Revenue */}
        <div
          className="p-5 rounded-2xl border transition-all hover:border-neutral-700 relative overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Total Revenue
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {formatPrice(initialStats.totalRevenue)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {initialStats.revenueGrowth}
            </span>
            <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
              vs. previous period
            </span>
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div
          className="p-5 rounded-2xl border transition-all hover:border-neutral-700 relative overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Total Orders
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {initialStats.totalOrders}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {initialStats.ordersGrowth}
            </span>
            <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
              vs. previous period
            </span>
          </div>
        </div>

        {/* Card 3: Total Customers */}
        <div
          className="p-5 rounded-2xl border transition-all hover:border-neutral-700 relative overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Total Customers
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {initialStats.totalCustomers}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {initialStats.customersGrowth}
            </span>
            <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
              vs. previous period
            </span>
          </div>
        </div>

        {/* Card 4: Catalog Products */}
        <div
          className="p-5 rounded-2xl border transition-all hover:border-neutral-700 relative overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
              Catalog Items
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold font-mono" style={{ color: "var(--admin-text)" }}>
            {initialStats.totalProducts}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-400 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              {initialStats.productsGrowth}
            </span>
            <span className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
              active designs
            </span>
          </div>
        </div>
      </div>

      {/* Middle Row: Sales Overview (Chart) + Top Selling Products + Quick Actions & Promo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Overview Chart (6 Cols) */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                  Sales Overview
                </h2>
                <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                  Daily volume and growth trends
                </p>
              </div>

              {/* Metric Tabs */}
              <div
                className="flex items-center p-1 rounded-xl border self-start"
                style={{
                  backgroundColor: "var(--admin-bg)",
                  borderColor: "var(--admin-border)",
                }}
              >
                {(["revenue", "orders", "customers"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setChartMetric(m)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                      chartMetric === m
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Trend Chart */}
            <div className="relative w-full h-56 pt-2 select-none">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = paddingY + ratio * (chartHeight - paddingY * 2);
                  const labelVal = Math.round(maxValue * (1 - ratio));
                  return (
                    <g key={ratio}>
                      <line
                        x1={paddingX}
                        y1={y}
                        x2={chartWidth - paddingX}
                        y2={y}
                        stroke="currentColor"
                        strokeDasharray="4 4"
                        className="opacity-15 text-neutral-500"
                      />
                      <text
                        x={paddingX - 8}
                        y={y + 3}
                        textAnchor="end"
                        className="text-[10px] fill-neutral-500 font-mono"
                      >
                        {chartMetric === "revenue" ? `GH₵${labelVal}` : labelVal}
                      </text>
                    </g>
                  );
                })}

                {/* Area Gradient Fill */}
                {areaD && <path d={areaD} fill="url(#areaGradient)" />}

                {/* Line Curve */}
                {pathD && (
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Data Points */}
                {points.map((pt, idx) => (
                  <g key={idx} className="group cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4"
                      className="fill-blue-500 stroke-2 stroke-neutral-950 transition-all group-hover:r-6"
                    />
                    {/* Tooltip on hover */}
                    <title>{`${pt.label}: ${chartMetric === "revenue" ? formatPrice(pt.val) : pt.val}`}</title>
                  </g>
                ))}

                {/* X Axis Labels */}
                {points.map((pt, idx) => (
                  <text
                    key={idx}
                    x={pt.x}
                    y={chartHeight - 4}
                    textAnchor="middle"
                    className="text-[10px] fill-neutral-400 font-medium"
                  >
                    {pt.label}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* Top Selling Products (3 Cols) */}
        <div
          className="lg:col-span-3 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                  Top Selling Products
                </h2>
                <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                  By items purchased
                </p>
              </div>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {initialStats.topSellingProducts.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">
                <Shirt className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No sales activity yet.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {initialStats.topSellingProducts.map((p) => (
                  <div key={p._id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-6 h-6 rounded-full bg-neutral-800 text-neutral-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                        {p.rank}
                      </div>
                      <div className="w-9 h-11 rounded-lg bg-neutral-900 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <Shirt className="w-4 h-4 text-neutral-600" />
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-semibold truncate" style={{ color: "var(--admin-text)" }}>
                          {p.name}
                        </p>
                        <p className="text-[10px]" style={{ color: "var(--admin-text-secondary)" }}>
                          {p.category}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                        {p.soldCount} sold
                      </p>
                      <span className="text-[10px] text-emerald-400 font-semibold">{p.growth}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Grow Business Promo (3 Cols) */}
        <div className="lg:col-span-3 space-y-4 flex flex-col justify-between">
          {/* Quick Actions Grid */}
          <div
            className="p-5 rounded-2xl border"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <h2 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "var(--admin-text-secondary)" }}>
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/products/new"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <Plus className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>Add Product</span>
              </Link>

              <Link
                href="/admin/coupons"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <Ticket className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>Create Coupon</span>
              </Link>

              <Link
                href="/admin/orders"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <ShoppingBag className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>Manage Orders</span>
              </Link>

              <Link
                href="/admin/categories"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <FolderPlus className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>Add Category</span>
              </Link>

              <Link
                href="/admin/customers"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <Users className="w-4 h-4 text-neutral-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>View Customers</span>
              </Link>

              <Link
                href="/admin/analytics"
                className="p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 hover:border-amber-500/50 hover:bg-neutral-850/40 transition-all text-center group"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <BarChart2 className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-semibold" style={{ color: "var(--admin-text)" }}>View Reports</span>
              </Link>
            </div>
          </div>

          {/* Grow Your Business Promo Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-900/40 via-neutral-900 to-neutral-950 border border-blue-500/30 relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] uppercase font-bold tracking-wider text-blue-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Grow Your Business
              </span>
              <h3 className="text-sm font-bold text-white leading-tight">
                Enhance your fashion store conversion.
              </h3>
              <p className="text-[11px] text-neutral-400 pt-1">
                Launch flash promotional drops and manage marketing banners directly.
              </p>
            </div>

            <div className="pt-4 relative z-10">
              <Link
                href="/admin/promotions"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all"
              >
                <span>Explore Features</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Orders (6 Cols) + Low Stock (3 Cols) + Activity Feed (3 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table (6 Cols) */}
        <div
          className="lg:col-span-6 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                  Recent Orders
                </h2>
                <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                  Latest transactions
                </p>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {initialStats.recentOrders.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">
                <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No orders placed yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      className="border-b text-[11px] uppercase tracking-wider"
                      style={{
                        borderColor: "var(--admin-border)",
                        color: "var(--admin-text-muted)",
                      }}
                    >
                      <th className="pb-3 font-semibold">Order #</th>
                      <th className="pb-3 font-semibold">Customer</th>
                      <th className="pb-3 font-semibold">Items</th>
                      <th className="pb-3 font-semibold">Total</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Date</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-850/40">
                    {initialStats.recentOrders.map((o) => (
                      <tr key={o._id} className="hover:bg-neutral-850/30">
                        <td className="py-3 font-mono font-bold" style={{ color: "var(--admin-text)" }}>
                          #{o.orderNumber}
                        </td>
                        <td className="py-3 font-medium" style={{ color: "var(--admin-text-secondary)" }}>
                          {o.customer?.fullName || "Guest"}
                        </td>
                        <td className="py-3" style={{ color: "var(--admin-text-muted)" }}>
                          {o.items?.length || 1} items
                        </td>
                        <td className="py-3 font-mono font-bold" style={{ color: "var(--admin-text)" }}>
                          {formatPrice(o.total)}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              o.orderStatus === "DELIVERED"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : o.orderStatus === "SHIPPED"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : o.orderStatus === "PROCESSING"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : o.orderStatus === "CANCELLED"
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : "bg-neutral-800 text-neutral-300"
                            }`}
                          >
                            {o.orderStatus.toLowerCase()}
                          </span>
                        </td>
                        <td className="py-3 text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
                          {new Date(o.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                        </td>
                        <td className="py-3 text-right">
                          <Link
                            href={`/admin/orders/${o._id}`}
                            className="p-1 rounded hover:bg-neutral-800 inline-block text-neutral-400 hover:text-white"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Products (3 Cols) */}
        <div
          className="lg:col-span-3 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                  Low Stock Products
                </h2>
                <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                  Requires attention
                </p>
              </div>
              <Link
                href="/admin/inventory"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {initialStats.lowStockVariants.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500/40" />
                <p>All stock levels healthy!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {initialStats.lowStockVariants.slice(0, 5).map((v) => (
                  <div
                    key={v._id}
                    className="p-2.5 rounded-xl border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: "var(--admin-bg)",
                      borderColor: "var(--admin-border)",
                    }}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-9 h-11 rounded-lg bg-neutral-900 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {v.productId?.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={v.productId.images[0]} alt={v.productId.name} className="w-full h-full object-cover" />
                        ) : (
                          <Shirt className="w-4 h-4 text-neutral-600" />
                        )}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-semibold truncate" style={{ color: "var(--admin-text)" }}>
                          {v.productId?.name || "Product"}
                        </p>
                        <p className="text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
                          {v.color} / {v.size}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          v.stock === 0
                            ? "bg-rose-500/20 text-rose-400"
                            : "bg-amber-500/20 text-amber-400"
                        }`}
                      >
                        {v.stock === 0 ? "Out of stock" : `${v.stock} left`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Activity Feed (3 Cols) */}
        <div
          className="lg:col-span-3 p-6 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                  Activity Feed
                </h2>
                <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                  Real-time events
                </p>
              </div>
              <Link
                href="/admin/notifications"
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {initialStats.activityFeed.length === 0 ? (
              <div className="py-12 text-center text-xs text-neutral-500">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No recent activities yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {initialStats.activityFeed.map((act) => {
                  let badgeColor = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                  if (act.type === "STOCK") badgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                  if (act.type === "CUSTOMER") badgeColor = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                  if (act.type === "COUPON") badgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                  if (act.type === "RETURN") badgeColor = "bg-rose-500/10 text-rose-400 border-rose-500/20";
                  if (act.type === "REVIEW") badgeColor = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

                  return (
                    <div key={act.id} className="flex items-start gap-2.5">
                      <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${badgeColor}`}>
                        {act.type === "ORDER" && <ShoppingBag className="w-3.5 h-3.5" />}
                        {act.type === "STOCK" && <Package className="w-3.5 h-3.5" />}
                        {act.type === "CUSTOMER" && <Users className="w-3.5 h-3.5" />}
                        {act.type === "COUPON" && <Ticket className="w-3.5 h-3.5" />}
                        {act.type === "RETURN" && <RotateCcw className="w-3.5 h-3.5" />}
                        {act.type === "REVIEW" && <Star className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 truncate">
                        <p className="text-xs font-bold leading-tight" style={{ color: "var(--admin-text)" }}>
                          {act.title}
                        </p>
                        <p className="text-[11px] truncate mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>
                          {act.desc}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono shrink-0" style={{ color: "var(--admin-text-muted)" }}>
                        {act.time}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Customers Table (from Reference UI) */}
      <div
        className="p-6 rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--admin-card)",
          borderColor: "var(--admin-border)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Recent Customers
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Registered customer directory
            </p>
          </div>
          <Link
            href="/admin/customers"
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        {initialStats.recentCustomers.length === 0 ? (
          <div className="py-12 text-center text-xs text-neutral-500">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No customers registered yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text-muted)",
                  }}
                >
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Phone</th>
                  <th className="pb-3 font-semibold">Orders</th>
                  <th className="pb-3 font-semibold">Total Spent</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {initialStats.recentCustomers.map((c) => (
                  <tr key={c._id} className="hover:bg-neutral-850/30">
                    <td className="py-3 font-bold" style={{ color: "var(--admin-text)" }}>
                      <Link href={`/admin/customers/${c._id}`} className="hover:text-amber-400 transition-colors">
                        {c.name}
                      </Link>
                    </td>
                    <td className="py-3" style={{ color: "var(--admin-text-secondary)" }}>
                      {c.email}
                    </td>
                    <td className="py-3 font-mono" style={{ color: "var(--admin-text-muted)" }}>
                      {c.phone || "N/A"}
                    </td>
                    <td className="py-3 font-bold" style={{ color: "var(--admin-text)" }}>
                      {c.orders}
                    </td>
                    <td className="py-3 font-mono font-bold text-emerald-400">
                      {formatPrice(c.totalSpent)}
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Active
                      </span>
                    </td>
                    <td className="py-3 text-[11px]" style={{ color: "var(--admin-text-muted)" }}>
                      {new Date(c.createdAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer from Reference UI */}
      <footer
        className="pt-6 pb-4 border-t flex flex-col sm:flex-row items-center justify-between text-xs gap-3"
        style={{
          borderColor: "var(--admin-border)",
          color: "var(--admin-text-muted)",
        }}
      >
        <p>© 2026 Wearlo. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link href="/terms" className="hover:underline">Terms of Service</Link>
          <Link href="/contact" className="hover:underline">Help</Link>
        </div>
      </footer>
    </div>
  );
}
