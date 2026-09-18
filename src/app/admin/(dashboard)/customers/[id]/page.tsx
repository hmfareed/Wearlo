"use client";

import React, { useState, useEffect, useTransition, use } from "react";
import Link from "next/link";
import { getCustomerDetailsAction, toggleCustomerStatusAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  DollarSign,
  MapPin,
  Star,
  Loader2,
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";

export default function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const customerId = resolvedParams.id;

  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  const loadCustomer = async () => {
    setLoading(true);
    const res = await getCustomerDetailsAction(customerId);
    if (res.success && res.data) {
      setCustomer(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCustomer();
  }, [customerId]);

  const handleToggleStatus = () => {
    startTransition(async () => {
      const res = await toggleCustomerStatusAction(customerId);
      if (res.success) {
        setMsg(res.message || "Customer status updated.");
        await loadCustomer();
      }
    });
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center text-neutral-500 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
        <span className="text-sm">Loading customer profile...</span>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="py-20 text-center space-y-4">
        <p style={{ color: "var(--admin-text-secondary)" }}>Customer not found.</p>
        <Link
          href="/admin/customers"
          className="inline-block px-4 py-2 rounded-xl border text-xs font-semibold"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
            color: "var(--admin-text)",
          }}
        >
          ← Back to Customers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="p-2 rounded-xl border transition-colors hover:border-neutral-600"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text-secondary)",
            }}
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
                {customer.name}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  customer.isActive !== false
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                }`}
              >
                {customer.isActive !== false ? "Active" : "Suspended"}
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>
              Customer since {new Date(customer.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleStatus}
          disabled={isPending}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
            customer.isActive !== false
              ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20"
          }`}
        >
          {customer.isActive !== false ? (
            <>
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Suspend Account</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Reactivate Account</span>
            </>
          )}
        </button>
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
          {msg}
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Lifetime Total Spend
          </span>
          <div className="text-2xl font-extrabold font-mono text-emerald-400 mt-1">
            {formatPrice(customer.totalSpent)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">From verified paid orders</p>
        </div>

        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Orders Placed
          </span>
          <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: "var(--admin-text)" }}>
            {customer.orderCount}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Lifetime customer transactions</p>
        </div>

        <div
          className="p-5 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Average Order Value (AOV)
          </span>
          <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: "var(--admin-text)" }}>
            {formatPrice(customer.aov)}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Typical basket size</p>
        </div>
      </div>

      {/* Profile & Addresses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact info */}
        <div
          className="p-5 rounded-2xl border space-y-3"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center gap-2 border-b pb-2.5 text-xs font-bold uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
            <User className="w-3.5 h-3.5 text-amber-400" />
            <span>Contact Information</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-neutral-500" />
              <span style={{ color: "var(--admin-text)" }}>{customer.email}</span>
            </div>
            <div className="flex items-center gap-2 font-mono">
              <Phone className="w-4 h-4 text-neutral-500" />
              <span style={{ color: "var(--admin-text)" }}>{customer.phone || "Not provided"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neutral-500" />
              <span style={{ color: "var(--admin-text-secondary)" }}>
                Registered on {new Date(customer.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Saved Addresses */}
        <div
          className="p-5 rounded-2xl border space-y-3"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center gap-2 border-b pb-2.5 text-xs font-bold uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
            <MapPin className="w-3.5 h-3.5 text-amber-400" />
            <span>Saved Shipping Addresses ({customer.addresses?.length || 0})</span>
          </div>
          {customer.addresses?.length === 0 ? (
            <p className="text-xs text-neutral-500 py-3">No saved addresses on file.</p>
          ) : (
            <div className="space-y-2.5">
              {customer.addresses?.map((addr: any, idx: number) => (
                <div key={idx} className="text-xs p-2.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
                  <p className="font-bold" style={{ color: "var(--admin-text)" }}>
                    {addr.fullName} ({addr.phone})
                  </p>
                  <p className="text-neutral-400">
                    {addr.area}, {addr.city} • {addr.region}
                  </p>
                  {addr.street && <p className="text-neutral-500">{addr.street}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order History Table */}
      <div
        className="p-6 rounded-2xl border space-y-4"
        style={{
          backgroundColor: "var(--admin-card)",
          borderColor: "var(--admin-border)",
        }}
      >
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
              Order History ({customer.orders?.length || 0})
            </h2>
          </div>
        </div>

        {customer.orders?.length === 0 ? (
          <p className="text-xs text-neutral-500 py-6 text-center">This customer has not placed any orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-muted)" }}>
                  <th className="pb-3">Order #</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {customer.orders?.map((o: any) => (
                  <tr key={o._id} className="hover:bg-neutral-850/30">
                    <td className="py-3 font-mono font-bold" style={{ color: "var(--admin-text)" }}>
                      #{o.orderNumber}
                    </td>
                    <td className="py-3" style={{ color: "var(--admin-text-secondary)" }}>
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3" style={{ color: "var(--admin-text-secondary)" }}>
                      {o.items?.length || 1} items
                    </td>
                    <td className="py-3 font-mono font-bold" style={{ color: "var(--admin-text)" }}>
                      {formatPrice(o.total)}
                    </td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        o.paymentStatus === "PAID" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400"
                      }`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className="capitalize" style={{ color: "var(--admin-text-secondary)" }}>
                        {o.orderStatus.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/admin/orders/${o._id}`}
                        className="inline-flex items-center gap-1 text-blue-400 hover:underline font-semibold"
                      >
                        <span>Manage</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Reviews */}
      {customer.reviews?.length > 0 && (
        <div
          className="p-6 rounded-2xl border space-y-3"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <Star className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
              Submitted Reviews ({customer.reviews.length})
            </h2>
          </div>
          <div className="space-y-3">
            {customer.reviews.map((r: any) => (
              <div key={r._id} className="p-3 rounded-xl border text-xs space-y-1" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
                <div className="flex items-center justify-between">
                  <span className="font-bold" style={{ color: "var(--admin-text)" }}>{r.title}</span>
                  <span className="text-amber-400 font-bold">{r.rating} ★</span>
                </div>
                <p style={{ color: "var(--admin-text-secondary)" }}>{r.comment}</p>
                <p className="text-[10px] text-neutral-500">For {r.productId?.name || "Apparel product"}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
