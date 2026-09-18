"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { getCategoriesAction, createCategoryAction } from "@/actions/admin";
import { Plus, Loader2, Folder, Tag } from "lucide-react";
import { ImageUpload } from "@/components/ui/ImageUpload";

const REFERENCE_CATEGORIES = [
  {
    _id: "ref-t-shirts",
    name: "T-Shirts",
    slug: "t-shirts",
    productCount: 0,
    image: "/images/categories/zero/t-shirts.jpg",
    description: "Heavyweight, oversized, and classic cut graphic & minimal tees.",
  },
  {
    _id: "ref-shirts",
    name: "Shirts",
    slug: "shirts",
    productCount: 0,
    image: "/images/categories/zero/shirts.jpg",
    description: "Smart-casual collared shirts, button-downs, and overshirts.",
  },
  {
    _id: "ref-hoodies",
    name: "Hoodies & Sweatshirts",
    slug: "hoodies",
    productCount: 0,
    image: "/images/categories/zero/hoodies-and-sweatshirts.jpg",
    description: "Cozy fleece hoodies and sweatshirts engineered for style and comfort.",
  },
  {
    _id: "ref-trousers",
    name: "Trousers",
    slug: "trousers",
    productCount: 0,
    image: "/images/categories/zero/trousers.jpg",
    description: "Tailored trousers, relaxed chinos, and pleated streetwear cuts.",
  },
  {
    _id: "ref-jeans",
    name: "Jeans",
    slug: "jeans",
    productCount: 0,
    image: "/images/categories/zero/jeans.jpg",
    description: "Premium washed, relaxed-fit, and straight leg selvedge denim jeans.",
  },
  {
    _id: "ref-joggers",
    name: "Joggers",
    slug: "joggers",
    productCount: 0,
    image: "/images/categories/zero/joggers.jpg",
    description: "Tapered and relaxed-fit joggers for everyday lounging or city strolls.",
  },
  {
    _id: "ref-shorts",
    name: "Shorts",
    slug: "shorts",
    productCount: 0,
    image: "/images/categories/zero/shorts.jpg",
    description: "Everyday sweat shorts, cargo shorts, and lightweight linen shorts.",
  },
  {
    _id: "ref-jackets",
    name: "Jackets & Outerwear",
    slug: "jackets",
    productCount: 0,
    image: "/images/categories/zero/jackets-and-outerwear.jpg",
    description: "Bomber jackets, chore coats, and lightweight windbreakers.",
  },
];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadCategories = async () => {
    setLoading(true);
    const res = await getCategoriesAction();
    if (res.success && res.data && res.data.length > 0) {
      // Map DB categories to cards
      const mapped = res.data.map((cat: any) => {
        const ref = REFERENCE_CATEGORIES.find(
          (r) => r.slug === cat.slug || r.name.toLowerCase() === cat.name.toLowerCase()
        );
        return {
          ...cat,
          productCount: typeof cat.productCount === "number" ? cat.productCount : 0,
          image: cat.image || (ref ? ref.image : "/images/categories/zero/t-shirts.jpg"),
        };
      });
      setCategories(mapped);
    } else {
      setCategories(REFERENCE_CATEGORIES);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createCategoryAction({ name, slug, description, image });
      if (!res.success) {
        setError(res.error || "Failed to create category.");
        return;
      }

      // Reset form and reload
      setName("");
      setSlug("");
      setDescription("");
      setImage("");
      setShowModal(false);
      await loadCategories();
    });
  };

  return (
    <div className="space-y-8">
      {/* Header matching categories.jpg */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1">
            CATEGORIES
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Manage Product Categories
          </h1>
          <p className="text-xs md:text-sm text-neutral-400 mt-2 max-w-2xl leading-relaxed">
            Organize your store with well-structured categories, Each category includes images, descriptions, SEO settings and product organization.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 font-semibold text-xs transition-all shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories Grid — Same 4x2 Visual Cards as Storefront, Seeded to 0 Products */}
      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-xs">Loading categories...</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <Folder className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No categories found</h3>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
            Create your first category or run the database seeder to populate default categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {categories.map((cat) => {
            const imgSrc =
              cat.image && cat.image.includes("/images/categories/")
                ? cat.image.replace("/images/categories/", "/images/categories/zero/").replace("/zero/zero/", "/zero/")
                : cat.image || `/images/categories/zero/${cat.slug}.jpg`;
            const count = typeof cat.productCount === "number" ? cat.productCount : 0;

            return (
              <Link
                key={cat._id || cat.slug}
                href={`/category/${cat.slug}`}
                className="group relative block rounded-2xl overflow-hidden border border-neutral-800/80 bg-neutral-900 transition-all duration-300 hover:border-neutral-700 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                title={`View ${cat.name} Collection (${count} products)`}
              >
                <div className="aspect-[384/308] w-full relative overflow-hidden bg-neutral-950">
                  <img
                    src={imgSrc}
                    alt={`${cat.name} - ${count} products`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-950/20 to-transparent flex flex-col justify-end p-3.5 pointer-events-none">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white drop-shadow-sm group-hover:text-amber-400 transition-colors truncate">
                        {cat.name}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/70 text-neutral-300 border border-neutral-700/80 shrink-0">
                        {count} {count === 1 ? "product" : "products"}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Add Category Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-white mb-1">Create New Category</h2>
            <p className="text-xs text-neutral-400 mb-5">
              Add a department or apparel collection to your store.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Hoodies & Sweatshirts"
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
                  placeholder="hoodies-and-sweatshirts"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of items in this category..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <ImageUpload
                value={image}
                onChange={setImage}
                folder="categories"
                label="Cover Image"
                helperText="Upload a JPG, PNG, or WEBP cover photo for this category collection."
              />

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Create Category</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
