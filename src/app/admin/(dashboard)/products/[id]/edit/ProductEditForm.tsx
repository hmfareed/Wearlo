"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  updateProductAction,
  deleteProductAction,
  duplicateProductAction,
} from "@/actions/admin";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Save,
  Shirt,
  ExternalLink,
  Copy,
  Archive,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface VariantRow {
  _id?: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  status?: "ACTIVE" | "INACTIVE";
}

interface ProductEditFormProps {
  product: any;
  categories: any[];
}

export function ProductEditForm({ product, categories }: ProductEditFormProps) {
  const router = useRouter();

  // Form State
  const [name, setName] = useState(product.name || "");
  const [slug, setSlug] = useState(product.slug || "");
  const [description, setDescription] = useState(product.description || "");
  const [categoryId, setCategoryId] = useState(
    product.category?._id || product.category || ""
  );
  const [brand, setBrand] = useState(product.brand || "Wearlo");
  const [imagesInput, setImagesInput] = useState(
    (product.images || []).join("\n")
  );
  const [tagsInput, setTagsInput] = useState(
    (product.tags || []).join(", ")
  );
  const [featured, setFeatured] = useState<boolean>(product.featured ?? false);
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "ARCHIVED">(
    product.status || "ACTIVE"
  );

  // Variants State
  const [variants, setVariants] = useState<VariantRow[]>(
    (product.variants || []).map((v: any) => ({
      _id: v._id,
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stock: v.stock,
      status: v.status || "ACTIVE",
    }))
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isCloning, setIsCloning] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const addVariantRow = () => {
    const newSku = `WL-${name.slice(0, 3).toUpperCase() || "SKU"}-${Date.now().toString().slice(-4)}`;
    setVariants([
      ...variants,
      {
        sku: newSku,
        size: "L",
        color: variants[0]?.color || "Jet Black",
        price: variants[0]?.price || 150,
        compareAtPrice: variants[0]?.compareAtPrice,
        stock: 10,
        status: "ACTIVE",
      },
    ]);
  };

  const removeVariantRow = (index: number) => {
    if (variants.length <= 1) {
      alert("A product requires at least one variant.");
      return;
    }
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariantRow = (index: number, field: keyof VariantRow, value: any) => {
    setVariants(
      variants.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    const images = imagesInput
      .split("\n")
      .map((s: string) => s.trim())
      .filter(Boolean);

    const tags = tagsInput
      .split(",")
      .map((s: string) => s.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await updateProductAction(product._id, {
        name,
        slug,
        description,
        categoryId,
        brand,
        images,
        tags,
        featured,
        status,
        variants,
      });

      if (res.success) {
        setSuccess("Product updated successfully!");
        router.refresh();
      } else {
        setError(res.error || "Failed to update product.");
      }
    });
  };

  const handleDuplicate = async () => {
    if (!confirm(`Duplicate product "${product.name}"? A new copy will be created as a Draft.`)) {
      return;
    }
    setIsCloning(true);
    setError(null);

    const res = await duplicateProductAction(product._id);
    setIsCloning(false);

    if (res.success && res.data) {
      router.push(`/admin/products/${res.data._id}/edit`);
    } else {
      setError(res.error || "Failed to duplicate product.");
    }
  };

  const handleArchive = async () => {
    if (!confirm(`Archive product "${product.name}"? It will no longer appear on the storefront.`)) {
      return;
    }
    setIsDeleting(true);
    setError(null);

    const res = await deleteProductAction(product._id, false);
    setIsDeleting(false);

    if (res.success) {
      router.push("/admin/products");
    } else {
      setError(res.error || "Failed to archive product.");
    }
  };

  const previewImages = imagesInput
    .split("\n")
    .map((s: string) => s.trim())
    .filter(Boolean);

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-16">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
            title="Back to Products"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Edit: {product.name}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  status === "ACTIVE"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : status === "DRAFT"
                    ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    : "bg-neutral-800 text-neutral-400"
                }`}
              >
                {status}
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Slug: <span className="font-mono text-neutral-300">/products/{slug}</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/products/${slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-white transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Store Preview</span>
          </Link>

          <button
            type="button"
            onClick={handleDuplicate}
            disabled={isCloning}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
          >
            {isCloning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            onClick={handleArchive}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs font-medium text-rose-400 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Archive className="w-3.5 h-3.5" />
            )}
            <span>Archive</span>
          </button>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/10 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Core Info & Variants */}
        <div className="lg:col-span-2 space-y-8">
          {/* General Information Card */}
          <div className="p-6 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Shirt className="w-4 h-4 text-amber-500" />
              <span>General Information</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-xs text-white placeholder-neutral-500 focus:border-amber-500 focus:outline-none resize-y"
                />
              </div>
            </div>
          </div>

          {/* Variants & Pricing Card */}
          <div className="p-6 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Product Variants & Pricing
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Configure size, color, pricing, and individual variant stock levels.
                </p>
              </div>

              <button
                type="button"
                onClick={addVariantRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Variant</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider">
                    <th className="pb-3 font-semibold">SKU</th>
                    <th className="pb-3 font-semibold">Size</th>
                    <th className="pb-3 font-semibold">Color</th>
                    <th className="pb-3 font-semibold">Price (GH₵)</th>
                    <th className="pb-3 font-semibold">Compare (GH₵)</th>
                    <th className="pb-3 font-semibold">Stock</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {variants.map((v, idx) => (
                    <tr key={v._id || idx} className="hover:bg-neutral-850/40">
                      <td className="py-2.5 pr-2">
                        <input
                          type="text"
                          required
                          value={v.sku}
                          onChange={(e) => updateVariantRow(idx, "sku", e.target.value)}
                          className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-white focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <input
                          type="text"
                          required
                          value={v.size}
                          onChange={(e) => updateVariantRow(idx, "size", e.target.value)}
                          className="w-16 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-white focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <input
                          type="text"
                          required
                          value={v.color}
                          onChange={(e) => updateVariantRow(idx, "color", e.target.value)}
                          className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-white focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <input
                          type="number"
                          required
                          min="0"
                          step="any"
                          value={v.price}
                          onChange={(e) => updateVariantRow(idx, "price", e.target.value)}
                          className="w-20 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-white focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={v.compareAtPrice ?? ""}
                          onChange={(e) =>
                            updateVariantRow(
                              idx,
                              "compareAtPrice",
                              e.target.value ? Number(e.target.value) : undefined
                            )
                          }
                          placeholder="None"
                          className="w-20 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-neutral-400 focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <input
                          type="number"
                          required
                          min="0"
                          value={v.stock}
                          onChange={(e) => updateVariantRow(idx, "stock", Number(e.target.value))}
                          className="w-16 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-white focus:border-amber-500 focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 pr-2">
                        <select
                          value={v.status || "ACTIVE"}
                          onChange={(e) => updateVariantRow(idx, "status", e.target.value)}
                          className="bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[10px] text-neutral-300 focus:border-amber-500 focus:outline-none"
                        >
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                        </select>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="p-1 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 transition-colors"
                          title="Delete variant"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Classification, Status & Media */}
        <div className="space-y-8">
          {/* Status & Categorization Card */}
          <div className="p-6 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Status & Catalog
            </h2>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Product Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              >
                <option value="ACTIVE">Active (Visible on store)</option>
                <option value="DRAFT">Draft (Hidden)</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              >
                <option value="" disabled>Select category</option>
                {categories.map((c: any) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="pt-2 border-t border-neutral-800">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-amber-500 focus:ring-amber-500"
                />
                <div>
                  <span className="text-xs font-semibold text-white">Featured Apparel</span>
                  <p className="text-[11px] text-neutral-400">
                    Display prominently on homepage showcase drops.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Media & Images Card */}
          <div className="p-6 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Product Images
            </h2>

            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Image URLs (One per line)
              </label>
              <textarea
                rows={4}
                value={imagesInput}
                onChange={(e) => setImagesInput(e.target.value)}
                placeholder="https://..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-xs font-mono text-white placeholder-neutral-600 focus:border-amber-500 focus:outline-none resize-y"
              />
            </div>

            {previewImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2 pt-2">
                {previewImages.map((url: string, i: number) => (
                  <div
                    key={i}
                    className="relative aspect-square rounded-lg border border-neutral-800 overflow-hidden bg-neutral-950"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Product image ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = "none";
                      }}
                    />
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-[9px] font-bold text-neutral-950">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tags & Search Keywords */}
          <div className="p-6 rounded-2xl bg-neutral-900/70 border border-neutral-800 space-y-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Tags & Search
            </h2>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                Tags (Comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="streetwear, oversized, summer"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
