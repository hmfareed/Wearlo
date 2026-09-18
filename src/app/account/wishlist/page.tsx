"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getWishlistAction, toggleWishlistAction } from "@/actions/wishlist";
import { formatPrice } from "@/lib/utils";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Loader2,
  Package,
} from "lucide-react";

export default function CustomerWishlistPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const fetchWishlist = async () => {
    try {
      const res = await getWishlistAction();
      if (res.success && res.data) {
        setProducts(res.data);
      }
    } catch (err) {
      console.error("Failed to load wishlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    const res = await toggleWishlistAction(productId);
    if (res.success) {
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    }
    setRemovingId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-850 pb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
            Saved For Later
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
            My Wishlist ({products.length})
          </h1>
        </div>

        <Link
          href="/shop"
          className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
        >
          <span>Continue browsing catalog</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="p-16 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
          <span>Loading wishlist items...</span>
        </div>
      ) : products.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-neutral-900/40 border border-neutral-850 space-y-4">
          <Heart className="w-10 h-10 text-neutral-700 mx-auto" />
          <h2 className="text-base font-bold text-white">Your wishlist is empty</h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Tap the heart icon on any garment to save items to your wishlist for quick access later.
          </p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div
              key={prod._id}
              className="p-4 rounded-3xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-800 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="w-full aspect-[3/4] rounded-2xl bg-neutral-950 border border-neutral-800/80 overflow-hidden relative flex items-center justify-center">
                  {prod.images && prod.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <Package className="w-8 h-8 text-neutral-700" />
                  )}

                  <button
                    onClick={() => handleRemove(prod._id)}
                    disabled={removingId === prod._id}
                    className="absolute top-2.5 right-2.5 p-2 rounded-full bg-neutral-900/80 hover:bg-rose-500 text-neutral-400 hover:text-white backdrop-blur-sm transition-colors cursor-pointer"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-white line-clamp-1">{prod.name}</h3>
                  <p className="text-xs font-mono font-bold text-amber-400 mt-1">
                    {prod.minPrice ? `From ${formatPrice(prod.minPrice)}` : "Price available"}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-2 border-t border-neutral-850/80 flex items-center gap-2">
                <Link
                  href={`/products/${prod.slug}`}
                  className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>View Product</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
