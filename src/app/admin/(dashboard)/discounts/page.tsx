import React from "react";
import Link from "next/link";
import { getCouponsAction } from "@/actions/coupon";
import { formatPrice } from "@/lib/utils";
import { Ticket, Percent, Megaphone, Plus, ArrowUpRight, Sparkles, CheckCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const res = await getCouponsAction();
  const coupons = res.data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Discounts & Marketing
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Manage discount vouchers, promotional seasonal sales, and customer order incentives.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/coupons"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-lg shadow-amber-500/10 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Voucher Code</span>
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Promo Coupons */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center mb-4">
              <Ticket className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Coupon Vouchers
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
              Alphanumeric checkout discount codes (e.g. WELCOME10, FLASH25).
            </p>
          </div>
          <div className="pt-5 flex items-center justify-between border-t mt-4" style={{ borderColor: "var(--admin-border)" }}>
            <span className="text-xs font-mono font-bold" style={{ color: "var(--admin-text)" }}>
              {coupons.length} Active Codes
            </span>
            <Link
              href="/admin/coupons"
              className="text-xs font-semibold text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>Manage Codes</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Campaign Promotions */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center mb-4">
              <Megaphone className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Promotional Campaigns
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
              Site-wide seasonal events, drop sales, and limited-time customer incentives.
            </p>
          </div>
          <div className="pt-5 flex items-center justify-between border-t mt-4" style={{ borderColor: "var(--admin-border)" }}>
            <span className="text-xs font-mono font-bold" style={{ color: "var(--admin-text)" }}>
              Seasonal Drops
            </span>
            <Link
              href="/admin/promotions"
              className="text-xs font-semibold text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>View Campaigns</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Store Banners */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Storefront Banners
            </h2>
            <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
              Manage top announcement ribbon text and homepage showcase messaging.
            </p>
          </div>
          <div className="pt-5 flex items-center justify-between border-t mt-4" style={{ borderColor: "var(--admin-border)" }}>
            <span className="text-xs font-mono font-bold" style={{ color: "var(--admin-text)" }}>
              Announcement Bar
            </span>
            <Link
              href="/admin/banners"
              className="text-xs font-semibold text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>Edit Banners</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Active Coupons Quick Table */}
      <div
        className="rounded-2xl border overflow-hidden p-6 space-y-4"
        style={{
          backgroundColor: "var(--admin-card)",
          borderColor: "var(--admin-border)",
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
            Active Promo Codes
          </h2>
          <Link
            href="/admin/coupons"
            className="text-xs font-semibold text-blue-400 hover:underline"
          >
            All Coupons ({coupons.length}) →
          </Link>
        </div>

        {coupons.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-500">
            No active promo codes. Click &quot;New Voucher Code&quot; to create your first coupon!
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
                  <th className="pb-3">Code</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Discount</th>
                  <th className="pb-3">Min. Order</th>
                  <th className="pb-3">Used</th>
                  <th className="pb-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {coupons.slice(0, 5).map((c: any) => (
                  <tr key={c._id}>
                    <td className="py-3 font-mono font-bold text-amber-400 text-sm">
                      {c.code}
                    </td>
                    <td className="py-3 capitalize" style={{ color: "var(--admin-text-secondary)" }}>
                      {c.type.toLowerCase()}
                    </td>
                    <td className="py-3 font-bold" style={{ color: "var(--admin-text)" }}>
                      {c.type === "PERCENTAGE" ? `${c.value}% OFF` : formatPrice(c.value)}
                    </td>
                    <td className="py-3" style={{ color: "var(--admin-text-secondary)" }}>
                      {c.minimumOrder > 0 ? formatPrice(c.minimumOrder) : "None"}
                    </td>
                    <td className="py-3 font-mono" style={{ color: "var(--admin-text-muted)" }}>
                      {c.usedCount} uses
                    </td>
                    <td className="py-3 text-right">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active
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
  );
}
