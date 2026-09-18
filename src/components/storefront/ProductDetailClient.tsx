"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import {
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Check,
  Ruler,
  AlertCircle,
  Plus,
  Minus,
} from "lucide-react";
import { submitReviewAction } from "@/actions/review";

interface VariantInfo {
  _id: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
}

interface ProductDetailProps {
  product: {
    _id: string;
    name: string;
    slug: string;
    description: string;
    brand: string;
    categoryName: string;
    images: string[];
    variants: VariantInfo[];
    reviews: any[];
  };
}

export function ProductDetailClient({ product }: ProductDetailProps) {
  const router = useRouter();
  const { addItem } = useCart();

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Group variants by color
  const colors = Array.from(new Set(product.variants.map((v) => v.color)));
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");

  // Filter sizes for selected color
  const colorVariants = product.variants.filter((v) => v.color === selectedColor);
  const [selectedSize, setSelectedSize] = useState(colorVariants[0]?.size || "");

  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  // Active Variant
  const activeVariant =
    colorVariants.find((v) => v.size === selectedSize) || colorVariants[0];

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const isLowStock = activeVariant && activeVariant.stock > 0 && activeVariant.stock <= 5;

  const handleAddToCart = () => {
    if (!activeVariant || isOutOfStock) return;

    addItem(
      {
        productId: product._id,
        productName: product.name,
        variantId: activeVariant._id,
        sku: activeVariant.sku,
        size: activeVariant.size,
        color: activeVariant.color,
        price: activeVariant.price,
        stock: activeVariant.stock,
        image: activeVariant.image || product.images[activeImageIdx],
      },
      quantity
    );
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewMsg(null);

    const res = await submitReviewAction({
      productId: product._id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });

    if (res.success) {
      setReviewMsg("Review submitted successfully! Thank you.");
      setTimeout(() => {
        setShowReviewModal(false);
        setReviewMsg(null);
      }, 2000);
    } else {
      setReviewMsg(res.error || "Failed to submit review.");
    }
    setReviewSubmitting(false);
  };

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : 5.0;

  return (
    <div className="space-y-16">
      {/* Product Showcase Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] rounded-3xl bg-neutral-900 border border-neutral-800 overflow-hidden relative shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[activeImageIdx] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                <span className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs uppercase tracking-wider">
                  Sold Out
                </span>
              </div>
            )}
          </div>

          {/* Gallery Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-24 rounded-xl border-2 overflow-hidden bg-neutral-900 shrink-0 transition-all ${
                    idx === activeImageIdx ? "border-amber-500 scale-102" : "border-neutral-800 opacity-60"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Information & Add to Cart */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-neutral-850 pb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-500">
              {product.categoryName} • {product.brand}
            </p>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              {product.name}
            </h1>

            {/* Ratings */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(avgRating) ? "fill-current" : "text-neutral-700"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-neutral-300 font-mono">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-xs text-neutral-500">
                ({product.reviews.length} reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pt-3">
              <span className="text-3xl font-black text-white font-mono">
                {formatPrice(activeVariant?.price || 150)}
              </span>
              {activeVariant?.compareAtPrice && (
                <span className="text-base font-mono text-neutral-500 line-through">
                  {formatPrice(activeVariant.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-neutral-300 uppercase tracking-wider">
                Color: <strong className="text-white">{selectedColor}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const isSelected = selectedColor === c;
                return (
                  <button
                    key={c}
                    onClick={() => {
                      setSelectedColor(c);
                      const availableForColor = product.variants.filter((v) => v.color === c);
                      if (availableForColor.length > 0) {
                        setSelectedSize(availableForColor[0].size);
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20"
                        : "bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-neutral-700"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selection (Circular Pills matching mockup) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-neutral-300 uppercase tracking-wider">
                Select Size
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {colorVariants.map((v) => {
                const isSelected = selectedSize === v.size;
                const isSoldOut = v.stock <= 0;

                return (
                  <button
                    key={v.size}
                    disabled={isSoldOut}
                    onClick={() => setSelectedSize(v.size)}
                    className={`w-12 h-12 rounded-full text-xs font-bold uppercase transition-all flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? "bg-white text-neutral-950 scale-105 shadow-lg"
                        : isSoldOut
                        ? "opacity-30 border border-neutral-800 text-neutral-600 line-through cursor-not-allowed"
                        : "bg-neutral-900 border border-neutral-800 text-white hover:border-neutral-600"
                    }`}
                  >
                    {v.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock Alerts */}
          {isLowStock && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                Hurry! Only <strong>{activeVariant?.stock} items</strong> remaining in this size.
              </span>
            </div>
          )}

          {/* Quantity Selector */}
          <div className="flex items-center gap-4 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Quantity
            </span>
            <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl p-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-1.5 text-neutral-400 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-mono font-bold text-sm text-white">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(Math.min(activeVariant?.stock || 10, quantity + 1))}
                className="p-1.5 text-neutral-400 hover:text-white"
                disabled={quantity >= (activeVariant?.stock || 1)}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3 pt-4">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="w-full py-3.5 px-6 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className="w-full py-3.5 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl shadow-amber-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Instant Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Guarantees */}
          <div className="pt-6 border-t border-neutral-850 grid grid-cols-2 gap-4 text-xs text-neutral-400">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-amber-500 shrink-0" />
              <span>1-3 Days Nationwide Delivery</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-amber-500 shrink-0" />
              <span>7-Day Return Policy</span>
            </div>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-neutral-850 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              Product Overview
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="pt-12 border-t border-neutral-850 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">Verified Customer Reviews</h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Based on genuine buyer feedback from completed purchases.
            </p>
          </div>
          <button
            onClick={() => setShowReviewModal(true)}
            className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Write a Review
          </button>
        </div>

        {product.reviews.length === 0 ? (
          <div className="py-12 text-center rounded-2xl bg-neutral-900/50 border border-neutral-850 p-6 text-xs text-neutral-400">
            No reviews yet for this piece. Be the first to review after purchase!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {product.reviews.map((r, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < r.rating ? "fill-current" : "text-neutral-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-neutral-500">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white">{r.title}</h4>
                <p className="text-xs text-neutral-300">{r.comment}</p>
                <p className="text-[10px] text-neutral-500">By {r.customerName}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold">Standard Size Guide (Inches)</h3>
              </div>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="p-1 text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-neutral-400">
              All Wearlo apparel follows an engineered relaxed streetwear drape. For a fitted look, consider sizing down.
            </p>

            <table className="w-full text-left text-xs border border-neutral-800 rounded-xl overflow-hidden">
              <thead className="bg-neutral-950 text-neutral-400 uppercase font-semibold">
                <tr>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Chest</th>
                  <th className="p-2.5">Length</th>
                  <th className="p-2.5">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800 font-mono text-neutral-200">
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">S</td>
                  <td className="p-2.5">40"</td>
                  <td className="p-2.5">28"</td>
                  <td className="p-2.5">19"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">M</td>
                  <td className="p-2.5">42"</td>
                  <td className="p-2.5">29"</td>
                  <td className="p-2.5">20"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">L</td>
                  <td className="p-2.5">44"</td>
                  <td className="p-2.5">30"</td>
                  <td className="p-2.5">21"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">XL</td>
                  <td className="p-2.5">47"</td>
                  <td className="p-2.5">31"</td>
                  <td className="p-2.5">22"</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-bold text-amber-400">2XL</td>
                  <td className="p-2.5">50"</td>
                  <td className="p-2.5">32"</td>
                  <td className="p-2.5">23"</td>
                </tr>
              </tbody>
            </table>

            <div className="pt-2 text-right">
              <button
                onClick={() => setShowSizeGuide(false)}
                className="px-4 py-2 rounded-xl bg-white text-neutral-950 font-bold text-xs"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 text-white">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-bold">Review {product.name}</h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="p-1 text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {reviewMsg && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
                {reviewMsg}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">
                  Rating
                </label>
                <div className="flex items-center gap-2 text-amber-400">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setReviewRating(num)}
                      className="p-1 text-lg"
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-mono font-bold text-white ml-2">
                    {reviewRating} Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Perfect oversized drape & fabric quality"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-1">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details on fit, fabric weight, and how it wears..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
