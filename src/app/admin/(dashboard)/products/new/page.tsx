"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCategoriesAction, createProductAction } from "@/actions/admin";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Save,
  Shirt,
  Sparkles,
} from "lucide-react";

interface VariantRow {
  id: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

// Standard clothing sizes shown as quick-add chips and in the size dropdown
const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];

export default function NewProductPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Form State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("Wearlo");
  const [imagesInput, setImagesInput] = useState(
    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800"
  );
  const [tagsInput, setTagsInput] = useState("t-shirt, oversized, streetwear");
  const [featured, setFeatured] = useState(false);

  // Variants State
  const [variants, setVariants] = useState<VariantRow[]>([
    {
      id: "1",
      sku: "TS-PNK-M",
      size: "M",
      color: "Raspberry Pink",
      price: 150,
      compareAtPrice: 180,
      stock: 20,
    },
    {
      id: "2",
      sku: "TS-PNK-L",
      size: "L",
      color: "Raspberry Pink",
      price: 150,
      compareAtPrice: 180,
      stock: 15,
    },
    {
      id: "3",
      sku: "TS-PNK-XL",
      size: "XL",
      color: "Raspberry Pink",
      price: 150,
      compareAtPrice: 180,
      stock: 10,
    },
  ]);

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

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

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(
      val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "")
    );
  };

  const addVariantRow = () => {
    const newId = Date.now().toString();
    setVariants([
      ...variants,
      {
        id: newId,
        sku: `WL-${Date.now().toString().slice(-4)}`,
        size: "L",
        color: "Jet Black",
        price: 150,
        stock: 10,
      },
    ]);
  };

  // Quick-add: create a variant row pre-filled with the clicked size
  const addVariantForSize = (size: string) => {
    const lastVariant = variants[variants.length - 1];
    const newId = Date.now().toString();
    setVariants((prev) => [
      ...prev,
      {
        id: newId,
        sku: `WL-${size}-${Date.now().toString().slice(-4)}`,
        size,
        color: lastVariant?.color || "Jet Black",
        price: lastVariant?.price ?? 150,
        compareAtPrice: lastVariant?.compareAtPrice,
        stock: 10,
      },
    ]);
  };

  const removeVariantRow = (id: string) => {
    if (variants.length <= 1) {
      alert("A product requires at least one variant.");
      return;
    }
    setVariants(variants.filter((v) => v.id !== id));
  };

  const updateVariantRow = (id: string, field: keyof VariantRow, value: any) => {
    setVariants(
      variants.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!categoryId) {
      setError("Please select or create a category first.");
      return;
    }

    const images = imagesInput
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const tags = tagsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await createProductAction({
        name,
        slug,
        description,
        categoryId,
        brand,
        images,
        tags,
        featured,
        variants: variants.map((v) => ({
          sku: v.sku,
          size: v.size,
          color: v.color,
          price: Number(v.price),
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
          stock: Number(v.stock),
        })),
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
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Create Apparel Design
          </h1>
          <p className="text-xs text-neutral-400">
            Define product attributes, imagery, and variant pricing matrix.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 text-sm font-bold text-white">
            <Shirt className="w-4 h-4 text-amber-500" />
            <span>Product Details</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                Product Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Soft Oversized Cotton T-Shirt"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="soft-oversized-cotton-t-shirt"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                Category
              </label>
              {loadingCategories ? (
                <div className="text-xs text-neutral-500 py-2.5">
                  Loading categories...
                </div>
              ) : (
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-6">
              <input
                type="checkbox"
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-700 bg-neutral-950 text-amber-500 focus:ring-amber-500"
              />
              <label
                htmlFor="featured"
                className="text-xs font-semibold text-white cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Feature on Homepage
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Soft, oversized cotton T-shirt featuring a relaxed fit and a clean, minimalist design..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Image URLs (One URL per line)
            </label>
            <textarea
              rows={2}
              required
              value={imagesInput}
              onChange={(e) => setImagesInput(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-mono resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="t-shirt, oversized, streetwear"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Variant Matrix Builder */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <h2 className="text-sm font-bold text-white">
                Sizes, Colors & Inventory Matrix
              </h2>
              <p className="text-[11px] text-neutral-400">
                Specify prices and available stock units for each variant combination.
              </p>
            </div>

            <button
              type="button"
              onClick={addVariantRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Variant</span>
            </button>
          </div>

          {/* Quick-add size chips */}
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Quick-add size:
            </span>
            {STANDARD_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => addVariantForSize(sz)}
                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-amber-500 hover:text-neutral-950 text-neutral-300 text-[11px] font-bold transition-all cursor-pointer border border-neutral-700 hover:border-amber-500"
              >
                {sz}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-neutral-400 uppercase tracking-wider border-b border-neutral-800 text-[10px]">
                  <th className="pb-2">SKU</th>
                  <th className="pb-2">Color</th>
                  <th className="pb-2">Size</th>
                  <th className="pb-2">Price (GH₵)</th>
                  <th className="pb-2">Compare At (GH₵)</th>
                  <th className="pb-2">Initial Stock</th>
                  <th className="pb-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {variants.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 pr-2">
                      <input
                        type="text"
                        required
                        value={v.sku}
                        onChange={(e) =>
                          updateVariantRow(v.id, "sku", e.target.value.toUpperCase())
                        }
                        className="w-28 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="text"
                        required
                        value={v.color}
                        onChange={(e) =>
                          updateVariantRow(v.id, "color", e.target.value)
                        }
                        placeholder="Raspberry Pink"
                        className="w-32 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      {/* Size: dropdown of standard sizes + custom fallback */}
                      {STANDARD_SIZES.includes(v.size) || v.size === "" ? (
                        <select
                          required
                          value={STANDARD_SIZES.includes(v.size) ? v.size : "CUSTOM"}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateVariantRow(v.id, "size", val === "CUSTOM" ? "" : val);
                          }}
                          className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-xs text-white font-bold focus:outline-none focus:border-amber-500"
                        >
                          {STANDARD_SIZES.map((sz) => (
                            <option key={sz} value={sz}>{sz}</option>
                          ))}
                          <option value="CUSTOM">Custom…</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          required
                          value={v.size}
                          onChange={(e) =>
                            updateVariantRow(v.id, "size", e.target.value.toUpperCase())
                          }
                          placeholder="e.g. 34, 36"
                          className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white text-center font-bold focus:outline-none focus:border-amber-500"
                        />
                      )}
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.price}
                        onChange={(e) =>
                          updateVariantRow(v.id, "price", Number(e.target.value))
                        }
                        className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        value={v.compareAtPrice || ""}
                        onChange={(e) =>
                          updateVariantRow(
                            v.id,
                            "compareAtPrice",
                            e.target.value ? Number(e.target.value) : undefined
                          )
                        }
                        placeholder="180"
                        className="w-24 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        required
                        min={0}
                        value={v.stock}
                        onChange={(e) =>
                          updateVariantRow(v.id, "stock", Number(e.target.value))
                        }
                        className="w-20 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono font-bold"
                      />
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeVariantRow(v.id)}
                        className="p-1.5 text-neutral-500 hover:text-rose-400 rounded transition-colors"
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

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 rounded-xl border border-neutral-800 text-xs font-semibold text-neutral-400 hover:text-white"
          >
            Discard
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Product...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Publish Product</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
