"use client";

import React, { useState, useEffect, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCategoriesAction, createProductAction } from "@/actions/admin";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Save,
  UploadCloud,
  X,
  Star,
  Check,
} from "lucide-react";

// Standard clothing sizes
const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];

interface VariantGroup {
  id: string;
  sizes: string[];
  color: string;
  stock: number | string;
}

export default function AddProductPage() {
  const router = useRouter();

  // Categories
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form Fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [price, setPrice] = useState<number | string>(150);

  // Variants state
  const [variantGroups, setVariantGroups] = useState<VariantGroup[]>([
    {
      id: "1",
      sizes: ["M", "L", "XL", "2XL"],
      color: "Black",
      stock: 25,
    },
  ]);

  // Status: Draft, Active, Archived
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE" | "ARCHIVED">("DRAFT");

  // Uploading and submission state
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    async function load() {
      const res = await getCategoriesAction();
      if (res.success && res.data) {
        setCategories(res.data);
        if (res.data.length > 0) {
          setCategoryId(res.data[0]._id);
        }
      }
      setLoadingCategories(false);
    }
    load();
  }, []);

  // Handle single or multiple image uploads
  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));
      formData.append("folder", "products");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image.");
      }

      const newUrls = data.urls || (data.url ? [data.url] : []);
      setImages((prev) => [...prev, ...newUrls]);
    } catch (err: any) {
      setError(err.message || "Failed to upload product image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const setAsCoverImage = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const target = prev[index];
      const remaining = prev.filter((_, i) => i !== index);
      return [target, ...remaining];
    });
  };

  // Variant Group Handlers
  const toggleSizeInGroup = (groupId: string, size: string) => {
    setVariantGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const exists = g.sizes.includes(size);
        const updatedSizes = exists
          ? g.sizes.filter((s) => s !== size)
          : [...g.sizes, size];
        return { ...g, sizes: updatedSizes };
      })
    );
  };

  const updateGroup = (
    groupId: string,
    field: "color" | "stock",
    value: any
  ) => {
    setVariantGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, [field]: value } : g))
    );
  };

  const addVariantGroup = () => {
    const newId = Date.now().toString();
    setVariantGroups((prev) => [
      ...prev,
      {
        id: newId,
        sizes: ["M", "L", "XL"],
        color: "White",
        stock: 20,
      },
    ]);
  };

  const removeVariantGroup = (groupId: string) => {
    if (variantGroups.length <= 1) {
      setError("At least one variant is required.");
      return;
    }
    setVariantGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please provide a product name.");
      return;
    }

    if (!categoryId) {
      setError("Please select a category.");
      return;
    }

    if (images.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      setError("Please enter a valid price.");
      return;
    }

    // Expand variant groups into individual database variant rows
    const flattenedVariants: {
      size: string;
      color: string;
      price: number;
      stock: number;
    }[] = [];

    for (const group of variantGroups) {
      if (!group.sizes || group.sizes.length === 0) {
        setError(`Please select at least one size for variant color "${group.color || 'Standard'}".`);
        return;
      }

      const numStock = Number(group.stock);
      if (isNaN(numStock) || numStock < 0) {
        setError(`Please enter a valid stock quantity for "${group.color || 'Standard'}".`);
        return;
      }

      for (const size of group.sizes) {
        flattenedVariants.push({
          size,
          color: (group.color || "Standard").trim(),
          price: numPrice,
          stock: numStock,
        });
      }
    }

    if (flattenedVariants.length === 0) {
      setError("Please configure at least one variant size.");
      return;
    }

    startTransition(async () => {
      const res = await createProductAction({
        name: name.trim(),
        description: description.trim(),
        categoryId,
        images,
        status,
        variants: flattenedVariants,
      });

      if (!res.success) {
        setError(res.error || "Failed to create product.");
        return;
      }

      router.push("/admin/products");
      router.refresh();
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-6 space-y-6">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
          title="Back to products"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Add Product
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Create a new apparel design for your catalog.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center justify-between">
          <span>⚠️ {error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Clean Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-neutral-800 bg-neutral-900/80 p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-sm"
      >
        {/* Product Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Product Name <span className="text-amber-500">*</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Oversized Heavyweight T-Shirt"
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Description <span className="text-amber-500">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Heavyweight 280 GSM cotton with relaxed boxy silhouette..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none transition-colors"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Category <span className="text-amber-500">*</span>
          </label>
          {loadingCategories ? (
            <div className="text-xs text-neutral-500 py-3">
              Loading categories...
            </div>
          ) : (
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Divider */}
        <hr className="border-neutral-800 my-2" />

        {/* Product Image */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Product Image <span className="text-amber-500">*</span>
          </label>

          {/* Uploaded Image Previews */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((url, idx) => {
                const isCover = idx === 0;
                return (
                  <div
                    key={`${url}-${idx}`}
                    className={`group relative rounded-xl overflow-hidden border bg-neutral-950 transition-all ${
                      isCover
                        ? "border-amber-500 ring-2 ring-amber-500/20"
                        : "border-neutral-800 hover:border-neutral-700"
                    }`}
                  >
                    <div className="aspect-[3/4] relative w-full bg-neutral-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Product photo ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />

                      {/* Primary Cover Badge or Set Button */}
                      {isCover ? (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-neutral-950 font-bold text-[10px] flex items-center gap-1 shadow-sm">
                          <Star className="w-3 h-3 fill-neutral-950" />
                          Cover Image
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAsCoverImage(idx)}
                          className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 hover:bg-amber-500 hover:text-neutral-950 text-neutral-300 font-semibold text-[10px] opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-xs flex items-center gap-1"
                          title="Set as cover image"
                        >
                          <Star className="w-3 h-3" />
                          Set Cover
                        </button>
                      )}

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-rose-600 text-neutral-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-xs"
                        title="Remove photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Upload Button / Dropzone */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-neutral-800 hover:border-amber-500/80 bg-neutral-950/60 hover:bg-neutral-900/60 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
          >
            {isUploading ? (
              <div className="py-2 flex items-center gap-2 text-neutral-300 text-xs">
                <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
                <span>Uploading product photo...</span>
              </div>
            ) : (
              <>
                <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-white">
                  + Upload Product Image
                </p>
                <p className="text-[11px] text-neutral-500">
                  Click or drag and drop. First image becomes the cover photo.
                </p>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="hidden"
            onChange={(e) => handleImageUpload(e.target.files)}
          />
        </div>

        {/* Divider */}
        <hr className="border-neutral-800 my-2" />

        {/* Price */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Price <span className="text-amber-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-400 select-none">
              GH₵
            </span>
            <input
              type="number"
              required
              min={0}
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="150"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-14 pr-4 py-3 text-sm text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>
        </div>

        {/* Divider */}
        <hr className="border-neutral-800 my-2" />

        {/* Variants Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Variants
            </h2>
            <button
              type="button"
              onClick={addVariantGroup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white transition-colors cursor-pointer border border-neutral-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Variant</span>
            </button>
          </div>

          {variantGroups.map((group, groupIdx) => (
            <div
              key={group.id}
              className="p-4 sm:p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4 relative"
            >
              {variantGroups.length > 1 && (
                <div className="flex items-center justify-between border-b border-neutral-850 pb-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Variant #{groupIdx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeVariantGroup(group.id)}
                    className="text-neutral-500 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                    title="Remove variant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Size Chips */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-300">
                  Size <span className="text-amber-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {STANDARD_SIZES.map((sz) => {
                    const isSelected = group.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSizeInGroup(group.id, sz)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-white text-neutral-950 border-white shadow-sm scale-105"
                            : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color & Stock Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-300">
                    Color <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={group.color}
                    onChange={(e) =>
                      updateGroup(group.id, "color", e.target.value)
                    }
                    placeholder="Black"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-neutral-300">
                    Stock Quantity <span className="text-amber-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={group.stock}
                    onChange={(e) =>
                      updateGroup(group.id, "stock", e.target.value)
                    }
                    placeholder="25"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <hr className="border-neutral-800 my-2" />

        {/* Status */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
            Status <span className="text-amber-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "DRAFT", label: "Draft" },
              { id: "ACTIVE", label: "Active" },
              { id: "ARCHIVED", label: "Archived" },
            ].map((st) => {
              const checked = status === st.id;
              return (
                <label
                  key={st.id}
                  onClick={() => setStatus(st.id as any)}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                    checked
                      ? "bg-neutral-800 border-amber-500 text-white shadow-sm"
                      : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-white"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      checked
                        ? "border-amber-500 bg-amber-500"
                        : "border-neutral-600 bg-neutral-900"
                    }`}
                  >
                    {checked && (
                      <div className="w-1.5 h-1.5 rounded-full bg-neutral-950" />
                    )}
                  </div>
                  <span className="text-xs font-semibold">{st.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <hr className="border-neutral-800 my-2" />

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 rounded-xl border border-neutral-800 text-xs font-semibold text-neutral-400 hover:text-white hover:bg-neutral-850 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer transition-all disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Product...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Product</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
