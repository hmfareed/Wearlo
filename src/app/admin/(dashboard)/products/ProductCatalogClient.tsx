"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import {
  duplicateProductAction,
  deleteProductAction,
  toggleProductStatusAction,
} from "@/actions/admin";
import {
  PlusCircle,
  Shirt,
  Image as ImageIcon,
  Search,
  Filter,
  Edit,
  Copy,
  Trash2,
  ExternalLink,
  Loader2,
  ChevronDown,
  Check,
  RotateCcw,
} from "lucide-react";

interface ProductCatalogClientProps {
  initialProducts: any[];
  categories: any[];
}

export function ProductCatalogClient({
  initialProducts,
  categories,
}: ProductCatalogClientProps) {
  const router = useRouter();

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // Action Loading States
  const [cloningId, setCloningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Filter Logic
  const filteredProducts = initialProducts.filter((p) => {
    // Search match
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      (p.variants &&
        p.variants.some(
          (v: any) =>
            v.sku.toLowerCase().includes(q) ||
            v.color.toLowerCase().includes(q) ||
            v.size.toLowerCase().includes(q)
        ));

    // Category match
    const catId = p.category?._id || p.category;
    const matchesCategory =
      selectedCategory === "ALL" || catId === selectedCategory;

    // Status match
    const matchesStatus =
      selectedStatus === "ALL" || p.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleDuplicate = async (p: any) => {
    setCloningId(p._id);
    const res = await duplicateProductAction(p._id);
    setCloningId(null);
    if (res.success && res.data) {
      router.refresh();
      router.push(`/admin/products/${res.data._id}/edit`);
    } else {
      alert(res.error || "Failed to duplicate product.");
    }
  };

  const handleArchive = async (p: any) => {
    if (
      !confirm(
        `Are you sure you want to archive "${p.name}"? It will be hidden from the storefront.`
      )
    ) {
      return;
    }
    setDeletingId(p._id);
    const res = await deleteProductAction(p._id, false);
    setDeletingId(null);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || "Failed to archive product.");
    }
  };

  const handleStatusChange = async (
    productId: string,
    newStatus: "ACTIVE" | "DRAFT" | "ARCHIVED"
  ) => {
    setStatusUpdatingId(productId);
    setActiveDropdownId(null);
    const res = await toggleProductStatusAction(productId, newStatus);
    setStatusUpdatingId(null);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || "Failed to update status.");
    }
  };

  // Metrics summary
  const activeCount = initialProducts.filter((p) => p.status === "ACTIVE").length;
  const draftCount = initialProducts.filter((p) => p.status === "DRAFT").length;
  const totalStock = initialProducts.reduce((sum, p) => sum + (p.totalStock || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Product Catalog
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            {initialProducts.length} designs in catalog • {activeCount} active on store • {totalStock} total units in stock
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

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by title, slug, SKU, color, or size..."
            className="w-full pl-10 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-xs text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 hover:text-white"
            >
              ×
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-neutral-500" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-xs text-neutral-300 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-1.5">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent text-xs text-neutral-300 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active ({activeCount})</option>
              <option value="DRAFT">Draft ({draftCount})</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Reset Filters */}
          {(searchTerm || selectedCategory !== "ALL" || selectedStatus !== "ALL") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("ALL");
                setSelectedStatus("ALL");
              }}
              className="p-2 rounded-xl bg-neutral-850 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
              title="Reset Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Catalog Table / Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <Shirt className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No matching products found</h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto mb-4">
            {searchTerm || selectedCategory !== "ALL" || selectedStatus !== "ALL"
              ? "Try adjusting your filters or search terms."
              : "Start building your fashion catalog or run the seeder."}
          </p>
          {searchTerm || selectedCategory !== "ALL" || selectedStatus !== "ALL" ? (
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("ALL");
                setSelectedStatus("ALL");
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs transition-colors"
            >
              Clear Filters
            </button>
          ) : (
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-neutral-950 font-bold text-xs hover:bg-neutral-200"
            >
              Create Your First Product
            </Link>
          )}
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
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {filteredProducts.map((p: any) => {
                  const minPrice =
                    p.variants?.length > 0
                      ? Math.min(...p.variants.map((v: any) => v.price))
                      : 0;
                  const maxPrice =
                    p.variants?.length > 0
                      ? Math.max(...p.variants.map((v: any) => v.price))
                      : 0;
                  const priceStr =
                    minPrice === maxPrice
                      ? formatPrice(minPrice)
                      : `${formatPrice(minPrice)} - ${formatPrice(maxPrice)}`;

                  const isCloningThis = cloningId === p._id;
                  const isDeletingThis = deletingId === p._id;
                  const isStatusUpdating = statusUpdatingId === p._id;

                  return (
                    <tr key={p._id} className="hover:bg-neutral-850/40 transition-colors">
                      {/* Product Name & Thumbnail */}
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
                            <Link
                              href={`/admin/products/${p._id}/edit`}
                              className="font-bold text-white text-sm hover:text-amber-400 transition-colors"
                            >
                              {p.name}
                            </Link>
                            <p className="text-[11px] font-mono text-neutral-400">
                              /products/{p.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-4 text-neutral-300">
                        {p.category?.name || "Unassigned"}
                      </td>

                      {/* Price */}
                      <td className="p-4 font-semibold text-white">{priceStr}</td>

                      {/* Variants Count */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-300 font-medium">
                          {p.variants?.length || 0} variants
                        </span>
                      </td>

                      {/* Total Stock */}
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

                      {/* Status Selector Dropdown */}
                      <td className="p-4 relative">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveDropdownId(
                                activeDropdownId === p._id ? null : p._id
                              )
                            }
                            disabled={isStatusUpdating}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                              p.status === "ACTIVE"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                                : p.status === "DRAFT"
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20"
                                : "bg-neutral-800 text-neutral-400 hover:bg-neutral-750"
                            }`}
                          >
                            {isStatusUpdating ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>
                                <span>{p.status}</span>
                                <ChevronDown className="w-3 h-3 opacity-60" />
                              </>
                            )}
                          </button>

                          {activeDropdownId === p._id && (
                            <div className="absolute left-0 mt-1.5 w-32 rounded-xl bg-neutral-900 border border-neutral-800 shadow-2xl py-1 z-30">
                              {(["ACTIVE", "DRAFT", "ARCHIVED"] as const).map(
                                (st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleStatusChange(p._id, st)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-neutral-300 hover:bg-neutral-800 hover:text-white flex items-center justify-between transition-colors cursor-pointer"
                                  >
                                    <span>{st}</span>
                                    {p.status === st && (
                                      <Check className="w-3 h-3 text-amber-400" />
                                    )}
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Action Buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live preview */}
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
                            title="View on Storefront"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>

                          {/* Edit */}
                          <Link
                            href={`/admin/products/${p._id}/edit`}
                            className="p-2 rounded-lg text-neutral-400 hover:text-amber-400 hover:bg-neutral-800 transition-colors"
                            title="Edit Product"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          {/* Duplicate */}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p)}
                            disabled={isCloningThis}
                            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
                            title="Duplicate Product"
                          >
                            {isCloningThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Archive/Delete */}
                          <button
                            type="button"
                            onClick={() => handleArchive(p)}
                            disabled={isDeletingThis}
                            className="p-2 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 transition-colors disabled:opacity-50 cursor-pointer"
                            title="Archive Product"
                          >
                            {isDeletingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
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
