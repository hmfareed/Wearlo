"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Instagram,
  Facebook,
  Linkedin,
  Check,
} from "lucide-react";

interface Colorway {
  id: string;
  name: string;
  label: string;
  slug: string;
  bgColor: string; // for mobile dynamic atmosphere
  accentColor: string;
  image: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  sizes: { size: string; sku: string; stock: number }[];
}

const COLORWAYS: Colorway[] = [
  {
    id: "pink",
    name: "Raspberry Pink",
    label: "Bold Raspberry",
    slug: "raspberry-pink-tshirt",
    bgColor: "from-rose-600 via-rose-700 to-rose-900",
    accentColor: "bg-rose-500",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=1000&auto=format&fit=crop&q=85",
    description:
      "Soft, oversized cotton T-shirt in a bold raspberry pink shade, featuring a relaxed fit and a clean, minimalist design for everyday wear.",
    price: 150,
    compareAtPrice: 180,
    sizes: [
      { size: "S", sku: "WL-PNK-S", stock: 12 },
      { size: "M", sku: "WL-PNK-M", stock: 20 },
      { size: "L", sku: "WL-PNK-L", stock: 15 },
      { size: "XL", sku: "WL-PNK-XL", stock: 8 },
      { size: "2XL", sku: "WL-PNK-2XL", stock: 5 },
    ],
  },
  {
    id: "black",
    name: "Jet Black Plain",
    label: "Jet Black",
    slug: "jet-black-tshirt",
    bgColor: "from-neutral-900 via-neutral-950 to-black",
    accentColor: "bg-neutral-800",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=1000&auto=format&fit=crop&q=85",
    description:
      "Heavyweight 280 GSM combed cotton crewneck in deep noir black. Tailored with dropped shoulders and reinforced ribbed collar.",
    price: 150,
    compareAtPrice: 180,
    sizes: [
      { size: "S", sku: "WL-BLK-S", stock: 15 },
      { size: "M", sku: "WL-BLK-M", stock: 25 },
      { size: "L", sku: "WL-BLK-L", stock: 18 },
      { size: "XL", sku: "WL-BLK-XL", stock: 10 },
      { size: "2XL", sku: "WL-BLK-2XL", stock: 6 },
    ],
  },
  {
    id: "milk",
    name: "Milk Plain T-shirt",
    label: "Milk White",
    slug: "milk-white-tshirt",
    bgColor: "from-stone-800 via-stone-900 to-stone-950",
    accentColor: "bg-stone-300 text-stone-950",
    image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=1000&auto=format&fit=crop&q=85",
    description:
      "Crafted from natural unbleached organic cotton. Relaxed streetwear boxy silhouette with an elevated, pristine aesthetic.",
    price: 150,
    compareAtPrice: 180,
    sizes: [
      { size: "M", sku: "WL-MLK-M", stock: 14 },
      { size: "L", sku: "WL-MLK-L", stock: 12 },
      { size: "XL", sku: "WL-MLK-XL", stock: 8 },
      { size: "2XL", sku: "WL-MLK-2XL", stock: 4 },
    ],
  },
  {
    id: "brown",
    name: "Brown Plain T-shirt",
    label: "Warm Mocha",
    slug: "warm-brown-tshirt",
    bgColor: "from-amber-950 via-stone-900 to-stone-950",
    accentColor: "bg-amber-800",
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=1000&auto=format&fit=crop&q=85",
    description:
      "Rich earth-toned heavyweight tee. Garment-dyed for a vintage patina and ultra-soft hand feel that drapes effortlessly.",
    price: 150,
    compareAtPrice: 180,
    sizes: [
      { size: "S", sku: "WL-BRN-S", stock: 8 },
      { size: "M", sku: "WL-BRN-M", stock: 15 },
      { size: "L", sku: "WL-BRN-L", stock: 10 },
      { size: "XL", sku: "WL-BRN-XL", stock: 6 },
    ],
  },
];

export function InteractiveStage() {
  const router = useRouter();
  const { addItem } = useCart();

  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const activeColorway = COLORWAYS[activeColorIdx];

  const [selectedSize, setSelectedSize] = useState("XL");
  const [addedToast, setAddedToast] = useState(false);

  const nextColorway = () => {
    setActiveColorIdx((prev) => (prev + 1) % COLORWAYS.length);
  };

  const prevColorway = () => {
    setActiveColorIdx((prev) => (prev - 1 + COLORWAYS.length) % COLORWAYS.length);
  };

  // Find active variant size
  const activeVariant =
    activeColorway.sizes.find((s) => s.size === selectedSize) ||
    activeColorway.sizes[0];

  const handleAddToCart = () => {
    addItem({
      productId: activeColorway.id,
      productName: `Wearlo Boxy Tee (${activeColorway.name})`,
      variantId: `${activeColorway.id}-${activeVariant.size}`,
      sku: activeVariant.sku,
      size: activeVariant.size,
      color: activeColorway.name,
      price: activeColorway.price,
      stock: activeVariant.stock,
      image: activeColorway.image,
    });

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const upcomingColorIdx = (activeColorIdx + 1) % COLORWAYS.length;
  const upcomingColorway = COLORWAYS[upcomingColorIdx];

  return (
    <div
      className={`relative min-h-[calc(100vh-4.5rem)] w-full transition-all duration-700 bg-gradient-to-br ${activeColorway.bgColor} text-white flex flex-col justify-between overflow-hidden`}
    >
      {/* Subtle ambient spotlight */}
      <div className="absolute inset-0 bg-radial from-transparent via-black/20 to-black/60 pointer-events-none" />

      {/* Main Responsive Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10 w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* =========================================
              DESKTOP LEFT COLUMN: Editorial Typography
              ========================================= */}
          <div className="hidden md:flex md:col-span-4 flex-col justify-between h-full space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
                Wear Confidence
                <br />
                <span className="font-serif italic font-normal text-amber-300">
                  Define Your Style.
                </span>
              </h1>
              <p className="text-sm text-neutral-300 max-w-sm leading-relaxed">
                {activeColorway.description}
              </p>

              <div className="pt-2">
                <button
                  onClick={handleBuyNow}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-neutral-950 font-bold text-xs hover:bg-neutral-200 transition-all shadow-xl hover:scale-105 cursor-pointer"
                >
                  <span>Get the look</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-4 text-neutral-400 pt-8">
              <a href="#" className="hover:text-white transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* =========================================
              CENTER STAGE: Floating Hanger Garment
              ========================================= */}
          <div className="md:col-span-5 flex flex-col items-center justify-center relative">
            {/* Mobile Left Variant Rail */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col gap-3 md:hidden z-20">
              {COLORWAYS.map((c, idx) => (
                <button
                  key={c.id}
                  onClick={() => setActiveColorIdx(idx)}
                  className={`group flex flex-col items-center gap-1 transition-all ${
                    idx === activeColorIdx
                      ? "scale-110 opacity-100"
                      : "opacity-60 hover:opacity-100"
                  }`}
                >
                  <div
                    className={`w-11 h-14 rounded-xl border-2 overflow-hidden bg-neutral-900 shadow-md ${
                      idx === activeColorIdx ? "border-white" : "border-white/30"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={c.image}
                      alt={c.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[9px] font-bold text-white tracking-tighter max-w-[50px] truncate">
                    {c.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Garment Stage Container */}
            <div className="relative flex flex-col items-center justify-center pl-10 md:pl-0">
              {/* Wooden Coat Hanger Graphic above shirt */}
              <div className="w-48 sm:w-60 h-10 relative flex justify-center items-end -mb-2 z-10 pointer-events-none drop-shadow-lg">
                <svg viewBox="0 0 200 40" className="w-full h-full text-amber-700">
                  <path
                    d="M100 8 C100 2, 108 2, 108 8 C108 14, 100 18, 100 22"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10 38 L100 22 L190 38"
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Floating Apparel Image */}
              <div className="relative w-64 sm:w-80 md:w-96 aspect-[3/4] transition-transform duration-500 hover:scale-102 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeColorway.image}
                  alt={activeColorway.name}
                  className="w-full h-full object-cover rounded-3xl shadow-2xl shadow-black/60 border border-white/10"
                />

                {/* Left/Right Carousel Nav Arrows */}
                <button
                  onClick={prevColorway}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/90 transition-all cursor-pointer"
                  aria-label="Previous colorway"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextColorway}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-black/90 transition-all cursor-pointer"
                  aria-label="Next colorway"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Realistic Elliptical Drop Shadow Below Garment */}
              <div className="w-48 sm:w-64 h-5 rounded-[100%] bg-black/50 blur-md mt-4 transform scale-y-50" />

              {/* Slogan underneath center stage */}
              <p className="mt-4 font-serif italic text-sm md:text-base text-neutral-300 tracking-wider">
                Dress Better. Feel Better.
              </p>
            </div>
          </div>

          {/* =========================================
              DESKTOP RIGHT COLUMN / MOBILE BOTTOM:
              Size Selector, Pricing & CTAs
              ========================================= */}
          <div className="md:col-span-3 flex flex-col justify-between h-full space-y-6 md:space-y-8 pl-10 md:pl-0">
            {/* Price section */}
            <div className="space-y-1">
              {activeColorway.compareAtPrice && (
                <p className="text-xs text-neutral-400 line-through font-mono">
                  {formatPrice(activeColorway.compareAtPrice)}
                </p>
              )}
              <div className="text-3xl lg:text-4xl font-black tracking-tight text-white font-mono">
                {formatPrice(activeColorway.price)}
              </div>
              <p className="text-[11px] text-amber-300 font-semibold uppercase tracking-wider">
                {activeColorway.name}
              </p>
            </div>

            {/* Size Selector (Circular Pills) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300">
                Choose your size
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {activeColorway.sizes.map((s) => {
                  const isSelected = selectedSize === s.size;
                  return (
                    <button
                      key={s.size}
                      onClick={() => setSelectedSize(s.size)}
                      className={`w-11 h-11 rounded-full font-bold text-xs uppercase flex items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? "bg-white text-neutral-950 scale-110 shadow-lg"
                          : "bg-black/60 border border-white/20 text-white hover:bg-black/80"
                      }`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={handleAddToCart}
                className="w-full py-3 px-5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/30 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="w-full py-3 px-5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl shadow-amber-500/20"
              >
                <span>Buy Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Next Colorway Preview Card (Desktop) */}
            <div
              onClick={nextColorway}
              className="hidden md:flex items-center gap-3 p-3 rounded-2xl bg-black/40 border border-white/10 hover:border-white/30 backdrop-blur-md cursor-pointer transition-all hover:scale-102"
            >
              <div className="w-12 h-14 rounded-xl overflow-hidden bg-neutral-900 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={upcomingColorway.image}
                  alt={upcomingColorway.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider">
                  Next Colorway
                </p>
                <p className="text-xs font-bold text-white truncate">
                  {upcomingColorway.label}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Added to Bag Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-neutral-900 border border-amber-500/40 text-white shadow-2xl flex items-center gap-3 animate-slide-up">
          <div className="w-8 h-8 rounded-full bg-emerald-500 text-neutral-950 flex items-center justify-center">
            <Check className="w-5 h-5 font-bold" />
          </div>
          <div>
            <p className="text-xs font-bold">Added to Shopping Bag!</p>
            <p className="text-[11px] text-neutral-400">
              {activeColorway.name} • Size {selectedSize}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
