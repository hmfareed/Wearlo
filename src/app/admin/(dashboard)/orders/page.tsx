import React from "react";
import Link from "next/link";
import { getOrdersAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Eye, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentStatus = resolvedParams.status || "ALL";

  const res = await getOrdersAction(currentStatus);
  const orders = res.data || [];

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Customer Orders
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Monitor incoming purchases, payment verification, and fulfillment stages.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-neutral-800 text-xs">
        {statuses.map((s) => {
          const isActive = currentStatus === s.value;
          return (
            <Link
              key={s.value}
              href={`/admin/orders${s.value === "ALL" ? "" : `?status=${s.value}`}`}
              className={`px-3.5 py-2 rounded-xl font-medium whitespace-nowrap transition-colors ${
                isActive
                  ? "bg-amber-500 text-neutral-950 font-bold"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              {s.label}
            </Link>
          );
        })}
      </div>

      {/* Orders Table */}
      {orders.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <ShoppingBag className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No orders found</h3>
          <p className="text-xs text-neutral-400 mt-1">
            No orders match the current filter criteria.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider bg-neutral-950/40">
                  <th className="p-4 font-semibold">Order</th>
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Items</th>
                  <th className="p-4 font-semibold">Delivery Zone</th>
                  <th className="p-4 font-semibold">Total</th>
                  <th className="p-4 font-semibold">Payment</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-neutral-850/40">
                    <td className="p-4">
                      <span className="font-mono font-bold text-white text-sm">
                        #{o.orderNumber}
                      </span>
                      <div className="text-[10px] text-neutral-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-white">
                        {o.customer?.fullName || "Guest Customer"}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {o.customer?.phone}
                      </p>
                    </td>
                    <td className="p-4 text-neutral-300">
                      {o.items?.length || 0} line items
                    </td>
                    <td className="p-4 text-neutral-300">
                      {o.deliveryZoneName}
                    </td>
                    <td className="p-4 font-bold text-white">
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
                            ? "bg-emerald-500/10 text-emerald-400"
                            : o.orderStatus === "CANCELLED"
                            ? "bg-rose-500/10 text-rose-400"
                            : "bg-neutral-800 text-neutral-300"
                        }`}
                      >
                        {o.orderStatus.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${o._id}`}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-medium">Manage</span>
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
