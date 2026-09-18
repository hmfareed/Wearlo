import React from "react";
import { getCustomersAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import { Users, Mail, Phone } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const res = await getCustomersAction();
  const customers = res.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Customer Directory
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Registered buyer accounts, contact profiles, and lifetime purchasing value.
        </p>
      </div>

      {customers.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <Users className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No registered customers yet</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Customers will automatically appear here upon registration or checkout.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider bg-neutral-950/40">
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Phone</th>
                  <th className="p-4 font-semibold">Registered</th>
                  <th className="p-4 font-semibold">Orders Placed</th>
                  <th className="p-4 font-semibold">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-neutral-850/40">
                    <td className="p-4">
                      <p className="font-bold text-white text-sm">{c.name}</p>
                      <div className="flex items-center gap-1 text-[11px] text-neutral-400 mt-0.5">
                        <Mail className="w-3 h-3 text-neutral-500" />
                        <span>{c.email}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {c.phone ? (
                        <div className="flex items-center gap-1 text-neutral-300 font-mono">
                          <Phone className="w-3 h-3 text-neutral-500" />
                          <span>{c.phone}</span>
                        </div>
                      ) : (
                        <span className="text-neutral-500 italic">Not provided</span>
                      )}
                    </td>
                    <td className="p-4 text-neutral-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-md bg-neutral-800 text-white font-bold">
                        {c.orderCount} orders
                      </span>
                    </td>
                    <td className="p-4 font-bold text-emerald-400 text-sm font-mono">
                      {formatPrice(c.totalSpent)}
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
