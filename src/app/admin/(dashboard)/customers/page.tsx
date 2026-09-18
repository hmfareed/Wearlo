import React from "react";
import Link from "next/link";
import { getCustomersAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import { Users, Mail, Phone, Search, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q?.toLowerCase().trim() || "";

  const res = await getCustomersAction();
  let customers = res.data || [];

  if (query) {
    customers = customers.filter(
      (c: any) =>
        c.name?.toLowerCase().includes(query) ||
        c.email?.toLowerCase().includes(query) ||
        c.phone?.includes(query)
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Customer Directory
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Registered buyer accounts, contact profiles, and lifetime purchasing value.
          </p>
        </div>

        {/* Search Bar */}
        <form method="GET" className="flex items-center gap-2">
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
              placeholder="Search by name, email, phone..."
              className="bg-transparent focus:outline-none placeholder-neutral-500 w-48 sm:w-60"
              style={{ color: "var(--admin-text)" }}
            />
          </div>
        </form>
      </div>

      {customers.length === 0 ? (
        <div
          className="py-16 text-center rounded-2xl border p-8"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <Users className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>
            No registered customers found
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Customers will automatically appear here upon registration or checkout.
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
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Phone</th>
                  <th className="p-4 font-semibold">Registered</th>
                  <th className="p-4 font-semibold">Orders Placed</th>
                  <th className="p-4 font-semibold">Lifetime Spend</th>
                  <th className="p-4 font-semibold text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-neutral-850/30 transition-colors">
                    <td className="p-4">
                      <Link
                        href={`/admin/customers/${c._id}`}
                        className="font-bold text-sm hover:text-amber-400 transition-colors"
                        style={{ color: "var(--admin-text)" }}
                      >
                        {c.name}
                      </Link>
                      <div className="flex items-center gap-1 text-[11px] mt-0.5" style={{ color: "var(--admin-text-secondary)" }}>
                        <Mail className="w-3 h-3 text-neutral-500" />
                        <span>{c.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {c.phone ? (
                        <div className="flex items-center gap-1 font-mono" style={{ color: "var(--admin-text-secondary)" }}>
                          <Phone className="w-3 h-3 text-neutral-500" />
                          <span>{c.phone}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-500 italic">Not provided</span>
                      )}
                    </td>
                    <td className="p-4" style={{ color: "var(--admin-text-muted)" }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span
                        className="px-2.5 py-1 rounded-md font-bold border"
                        style={{
                          backgroundColor: "var(--admin-bg)",
                          borderColor: "var(--admin-border)",
                          color: "var(--admin-text)",
                        }}
                      >
                        {c.orderCount} orders
                      </span>
                    </td>
                    <td className="p-4 font-bold text-emerald-400 text-sm font-mono">
                      {formatPrice(c.totalSpent)}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/customers/${c._id}`}
                        className="inline-flex items-center gap-1 p-1.5 rounded-lg border hover:border-neutral-600 transition-colors"
                        style={{
                          backgroundColor: "var(--admin-bg)",
                          borderColor: "var(--admin-border)",
                          color: "var(--admin-text)",
                        }}
                      >
                        <span className="text-[11px] font-semibold">View</span>
                        <ChevronRight className="w-3.5 h-3.5" />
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
