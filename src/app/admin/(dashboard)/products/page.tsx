import React from "react";
import Link from "next/link";
import { getProductsAction } from "@/actions/admin";
import { formatPrice } from "@/lib/utils";
import { PlusCircle, Shirt, Image as ImageIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const res = await getProductsAction();
  const products = res.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Product Catalog
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Manage your fashion apparel designs, colorways, size variants, and inventory.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-all shadow-lg shadow-amber-500/10 w-fit"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Product</span>
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <Shirt className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No products added yet</h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto mb-4">
            Start building your fashion catalog or run the seeder to view sample apparel.
          </p>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-neutral-950 font-bold text-xs hover:bg-neutral-200"
          >
            Create Your First Product
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider bg-neutral-950/40">
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Price</th>
                  <th className="p-4 font-semibold">Variants</th>
                  <th className="p-4 font-semibold">Total Stock</th>
                  <th className="p-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {products.map((p: any) => {
                  const minPrice =
                    p.variants.length > 0
                      ? Math.min(...p.variants.map((v: any) => v.price))
                      : 0;
                  const maxPrice =
                    p.variants.length > 0
                      ? Math.max(...p.variants.map((v: any) => v.price))
                      : 0;
                  const priceStr =
                    minPrice === maxPrice
                      ? formatPrice(minPrice)
                      : `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`;

                  return (
                    <tr key={p._id} className="hover:bg-neutral-850/40">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-14 rounded-lg bg-neutral-950 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {p.images?.[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-neutral-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{p.name}</p>
                            <p className="text-[11px] font-mono text-neutral-400">
                              /products/{p.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-neutral-300">
                        {p.category?.name || "Unassigned"}
                      </td>
                      <td className="p-4 font-semibold text-white">{priceStr}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300 font-medium">
                          {p.variants?.length || 0} variants
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`font-bold ${
                            p.totalStock === 0
                              ? "text-rose-400"
                              : p.totalStock <= 5
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {p.totalStock} units
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            p.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-neutral-800 text-neutral-400"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
