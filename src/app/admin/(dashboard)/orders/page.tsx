import React from "react";
import Link from "next/link";
import { getOrdersAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Eye, Clock, Search, Filter } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentStatus = resolvedParams.status || "ALL";
  const query = resolvedParams.q?.toLowerCase().trim() || "";

  const res = await getOrdersAction(currentStatus);
  let orders = res.data || [];

  if (query) {
    orders = orders.filter(
      (o: any) =>
        o.orderNumber?.toLowerCase().includes(query) ||
        o.customer?.fullName?.toLowerCase().includes(query) ||
        o.customer?.email?.toLowerCase().includes(query) ||
        o.customer?.phone?.includes(query)
    );
  }

  const statuses = [
    { label: "All Orders", value: "ALL" },
    { label: "Pending", value: "PENDING" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "Processing", value: "PROCESSING" },
    { label: "Packed", value: "PACKED" },
    { label: "Shipped", value: "SHIPPED" },
    { label: "Delivered", value: "DELIVERED" },
    { label: "Cancelled", value: "CANCELLED" },
    { label: "Returns", value: "RETURN_REQUESTED" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Orders & Fulfillment
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Monitor incoming purchases, payment verification, and fulfillment stages.
          </p>
        </div>

        {/* Search Bar */}
        <form method="GET" className="flex items-center gap-2">
          <input type="hidden" name="status" value={currentStatus} />
          <div
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <Search className="w-3.5 h-3.5 text-neutral-400" />
            <input
              type="text"
              name="q"
              defaultValue={query}
              placeholder="Search by order #, customer..."
              className="bg-transparent focus:outline-none placeholder-neutral-500 w-44 sm:w-56"
              style={{ color: "var(--admin-text)" }}
            />
          </div>
        </form>
      </div>

      {/* Filter Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b text-xs"
        style={{ borderColor: "var(--admin-border)" }}
      >
        {statuses.map((s) => {
          const isActive = currentStatus === s.value;
          return (
            <Link
              key={s.value}
              href={`/admin/orders${s.value === "ALL" ? "" : `?status=${s.value}`}${query ? `&q=${query}` : ""}`}
              className={`px-3.5 py-2 rounded-xl font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-blue-600 text-white font-bold"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-850/40"
              }`}
            >
              {s.label}
            </Link>
          );
        })}
      </div>

      {/* Orders Table */}
      {orders.length === 0 ? (
        <div
          className="py-16 text-center rounded-2xl border p-8"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>
            No orders found
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            No orders match the current filter criteria.
          </p>
        </div>
      ) : (
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--admin-border)",
                    backgroundColor: "var(--admin-bg)",
                    color: "var(--admin-text-muted)",
                  }}
                >
                  <th className="p-4 font-semibold">Order #</th>
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Items</th>
                  <th className="p-4 font-semibold">Delivery Zone</th>
                  <th className="p-4 font-semibold">Total</th>
                  <th className="p-4 font-semibold">Payment</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {orders.map((o: any) => (
                  <tr key={o._id} className="hover:bg-neutral-850/30 transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-sm" style={{ color: "var(--admin-text)" }}>
                        #{o.orderNumber}
                      </span>
                      <div className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold" style={{ color: "var(--admin-text)" }}>
                        {o.customer?.fullName || "Guest Customer"}
                      </p>
                      <p className="text-[11px]" style={{ color: "var(--admin-text-secondary)" }}>
                        {o.customer?.phone}
                      </p>
                    </td>
                    <td className="p-4" style={{ color: "var(--admin-text-secondary)" }}>
                      {o.items?.length || 1} items
                    </td>
                    <td className="p-4" style={{ color: "var(--admin-text-secondary)" }}>
                      {o.deliveryZoneName || "Standard Delivery"}
                    </td>
                    <td className="p-4 font-bold font-mono" style={{ color: "var(--admin-text)" }}>
                      {formatPrice(o.total)}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          o.paymentStatus === "PAID"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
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
                        {o.orderStatus.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${o._id}`}
                        className="p-1.5 rounded-lg border inline-flex items-center gap-1 transition-colors hover:border-neutral-600"
                        style={{
                          backgroundColor: "var(--admin-bg)",
                          borderColor: "var(--admin-border)",
                          color: "var(--admin-text)",
                        }}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-semibold">Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
