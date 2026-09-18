"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { HangerGarment, type GarmentColor } from "./HangerGarment";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Instagram,
  Facebook,
  Linkedin,
  Bell,
  User,
  Menu,
  Check,
  X,
  Sparkles,
} from "lucide-react";

interface Colorway {
  id: string;
  key: GarmentColor;
  name: string;
  label: string;
  slug: string;
  hex: string;
  mobileBg: string;
  desktopBg: string;
  accentBtnBg: string;
  accentBtnText: string;
  price: number;
  compareAtPrice?: number;
  currencyFormat: string;
  compareFormat?: string;
  description: string;
}

// 7 Colors matching user request: White, Red, Yellow, Brown, Black, Orange, Green
const COLORWAYS: Colorway[] = [
  {
    id: "red",
    key: "red",
    name: "Red Plain T-shirt",
    label: "Bold Red",
    slug: "red-plain-tshirt",
    hex: "#e1144b",
    mobileBg: "from-[#ff2a6d] via-[#e1144b] to-[#750420]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(244, 30, 85, 0.55) 0%, rgba(180, 15, 60, 0.65) 45%, #180309 100%)",
    accentBtnBg: "bg-[#ff1a53] hover:bg-[#e00f44]",
    accentBtnText: "text-white",
    price: 150,
    compareAtPrice: 180,
    currencyFormat: "#15,000",
    compareFormat: "#18,000",
    description:
      "Soft, oversized cotton T-shirt in a bold raspberry red shade, featuring a relaxed fit and a clean, minimalist design for everyday wear.",
  },
  {
    id: "black",
    key: "black",
    name: "Black Plain T-shirt",
    label: "Noir Black",
    slug: "black-plain-tshirt",
    hex: "#18181c",
    mobileBg: "from-[#2e2e36] via-[#1c1c22] to-[#0a0a0c]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(63, 63, 72, 0.45) 0%, rgba(30, 30, 35, 0.75) 45%, #0d0d10 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
    price: 100,
    compareAtPrice: 150,
    currencyFormat: "#10,000",
    compareFormat: "#15,000",
    description:
      "Heavyweight 280 GSM combed cotton crewneck in deep noir black. Tailored with dropped shoulders and reinforced ribbed collar.",
  },
  {
    id: "white",
    key: "white",
    name: "White Plain T-shirt",
    label: "Optic White",
    slug: "white-plain-tshirt",
    hex: "#f8fafc",
    mobileBg: "from-[#475569] via-[#334155] to-[#1e293b]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(148, 163, 184, 0.4) 0%, rgba(51, 65, 85, 0.7) 45%, #0f172a 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
    price: 110,
    compareAtPrice: 140,
    currencyFormat: "#11,000",
    compareFormat: "#14,000",
    description:
      "Classic optic white heavyweight cotton tee. Crisp, clean lines engineered for sharp everyday layering or standout minimalist presence.",
  },
  {
    id: "yellow",
    key: "yellow",
    name: "Yellow Plain T-shirt",
    label: "Golden Yellow",
    slug: "yellow-plain-tshirt",
    hex: "#eab308",
    mobileBg: "from-[#f59e0b] via-[#d97706] to-[#451a03]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(245, 158, 11, 0.5) 0%, rgba(180, 83, 9, 0.65) 45%, #1e0c03 100%)",
    accentBtnBg: "bg-[#f59e0b] hover:bg-[#d97706]",
    accentBtnText: "text-neutral-950",
    price: 140,
    compareAtPrice: 170,
    currencyFormat: "#14,000",
    compareFormat: "#17,000",
    description:
      "Vibrant golden-yellow heavyweight cotton tee. Radiant sun-drenched hue tailored in an effortless streetwear silhouette.",
  },
  {
    id: "orange",
    key: "orange",
    name: "Orange Plain T-shirt",
    label: "Sunset Orange",
    slug: "orange-plain-tshirt",
    hex: "#ea580c",
    mobileBg: "from-[#f97316] via-[#ea580c] to-[#7c2d12]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(249, 115, 22, 0.5) 0%, rgba(194, 65, 12, 0.65) 45%, #210802 100%)",
    accentBtnBg: "bg-[#ea580c] hover:bg-[#c2410c]",
    accentBtnText: "text-white",
    price: 150,
    compareAtPrice: 180,
    currencyFormat: "#15,000",
    compareFormat: "#18,000",
    description:
      "Warm sunset terracotta oversized tee. Garment-washed for exceptional drape, buttery hand feel, and rich tonal warmth.",
  },
  {
    id: "green",
    key: "green",
    name: "Green Plain T-shirt",
    label: "Pine Green",
    slug: "green-plain-tshirt",
    hex: "#16a34a",
    mobileBg: "from-[#22c55e] via-[#16a34a] to-[#052e16]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(34, 197, 94, 0.45) 0%, rgba(21, 128, 61, 0.65) 45%, #03170b 100%)",
    accentBtnBg: "bg-[#22c55e] hover:bg-[#16a34a]",
    accentBtnText: "text-neutral-950",
    price: 140,
    compareAtPrice: 170,
    currencyFormat: "#14,000",
    compareFormat: "#17,000",
    description:
      "Deep forest pine heavyweight tee. Organic combed cotton with an earthy botanical tone for sophisticated everyday styling.",
  },
  {
    id: "brown",
    key: "brown",
    name: "Brown Plain T-shirt",
    label: "Warm Mocha",
    slug: "brown-plain-tshirt",
    hex: "#6e3f28",
    mobileBg: "from-[#8c5338] via-[#6e3f28] to-[#260d01]",
    desktopBg:
      "radial-gradient(ellipse at 50% 40%, rgba(140, 83, 56, 0.5) 0%, rgba(92, 45, 23, 0.7) 45%, #180802 100%)",
    accentBtnBg: "bg-[#8c5338] hover:bg-[#6e3f28]",
    accentBtnText: "text-white",
    price: 130,
    compareAtPrice: 160,
    currencyFormat: "#13,000",
    compareFormat: "#16,000",
    description:
      "Rich earth-toned heavyweight tee. Garment-dyed for a vintage patina and ultra-soft hand feel that drapes effortlessly.",
  },
];

const AVAILABLE_SIZES = ["Xl", "2xl", "3xl", "4xl"];

// SVG Icons matching mockup
function TikTokIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.46 2.77 1.25-.01 2.44-.75 2.87-1.92.21-.52.27-1.1.26-1.66V.02Z" />
    </svg>
  );
}

function XTwitterIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function InteractiveStage() {
  const router = useRouter();
  const { totalItems, addItem, openCart } = useCart();

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("Xl");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  const activeColor = COLORWAYS[activeIdx];
  const upcomingIdx = (activeIdx + 1) % COLORWAYS.length;
  const upcomingColor = COLORWAYS[upcomingIdx];

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % COLORWAYS.length);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + COLORWAYS.length) % COLORWAYS.length);
  };

  const handleAddToCart = () => {
    addItem({
      productId: activeColor.id,
      productName: activeColor.name,
      variantId: `${activeColor.id}-${selectedSize.toLowerCase()}`,
      sku: `WL-${activeColor.id.toUpperCase()}-${selectedSize}`,
      size: selectedSize,
      color: activeColor.label,
      price: activeColor.price,
      stock: 25,
      image: undefined,
    });

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="relative w-full overflow-hidden transition-colors duration-700">
      {/* =========================================================================
          1. MOBILE STUDIO EXPERIENCE (< md) — Exactly Matches media_1789700281419.jpg
          ========================================================================= */}
      <div
        className={`md:hidden min-h-screen w-full bg-gradient-to-b ${activeColor.mobileBg} text-white flex flex-col justify-between p-4 pb-6 transition-all duration-700 relative`}
      >
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute inset-0 bg-radial from-white/12 via-transparent to-black/35 pointer-events-none" />

        {/* Mobile Header */}
        <div className="relative z-20 flex items-center justify-between pt-2 px-1">
          {/* Hamburger Menu */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-1 text-white hover:opacity-80 transition-opacity cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-7 h-7 stroke-[2.5]" />
          </button>

          {/* Editorial Serif Header: T-shirt */}
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white drop-shadow-md">
            T-shirt
          </h1>

          {/* Cart Icon with Counter Badge */}
          <button
            onClick={openCart}
            className="p-2 -mr-1 relative text-white hover:opacity-80 transition-opacity cursor-pointer"
            aria-label="View shopping bag"
          >
            <ShoppingBag className="w-6 h-6 stroke-[2.2]" />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white text-neutral-950 text-[10px] font-black flex items-center justify-center shadow-md">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Main Stage: Left Rail + Center Suspended Garment */}
        <div className="relative z-10 grid grid-cols-12 items-center py-2 flex-1">
          {/* Left Vertical Colorway Rail (Hanging Miniature Shirts on Wood Hangers) */}
          <div className="col-span-4 flex flex-col gap-3.5 z-20 pr-1 max-h-[380px] overflow-y-auto no-scrollbar py-1">
            {COLORWAYS.filter((c) => c.id !== activeColor.id).map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  const idx = COLORWAYS.findIndex((item) => item.id === c.id);
                  if (idx !== -1) setActiveIdx(idx);
                }}
                className="flex flex-col items-center text-center group cursor-pointer transition-transform active:scale-90"
              >
                <div className="w-14 h-16 flex items-center justify-center drop-shadow-md group-hover:scale-105 transition-transform">
                  <HangerGarment color={c.key} size="sm" shadow={false} />
                </div>
                <span className="text-[10px] font-semibold text-white/95 leading-tight mt-0.5 drop-shadow max-w-[68px]">
                  {c.name}
                </span>
              </button>
            ))}
          </div>

          {/* Center Stage: Floating Suspended Garment with Nav Chevrons */}
          <div className="col-span-8 relative flex flex-col items-center justify-center">
            {/* Left Nav Arrow */}
            <button
              onClick={handlePrev}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full border border-white/40 bg-black/25 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black/50 transition-all cursor-pointer"
              aria-label="Previous garment color"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Suspended T-shirt on Wooden Hanger */}
            <div className="transition-all duration-700 transform scale-95 sm:scale-105">
              <HangerGarment color={activeColor.key} size="lg" shadow={true} />
            </div>

            {/* Right Nav Arrow */}
            <button
              onClick={handleNext}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full border border-white/40 bg-black/25 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black/50 transition-all cursor-pointer"
              aria-label="Next garment color"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Mobile Bottom Details Section */}
        <div className="relative z-10 space-y-3.5 pt-2">
          {/* Select Size Header */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-white tracking-wide">
              Select Size
            </h2>

            {/* 4 Circular Size Pills (Xl active white, 2xl, 3xl, 4xl dark) */}
            <div className="flex items-center gap-3">
              {AVAILABLE_SIZES.map((sz) => {
                const isSelected = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`w-11 h-11 rounded-full font-extrabold text-xs flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white text-neutral-950 shadow-xl scale-105"
                        : "bg-neutral-950/90 text-white hover:bg-neutral-900 shadow-md border border-black/30"
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description Paragraph */}
          <p className="text-xs text-white/95 leading-relaxed font-normal">
            {activeColor.description}
          </p>

          {/* Price */}
          <div className="text-base font-extrabold text-white tracking-tight">
            {activeColor.currencyFormat}{" "}
            <span className="text-[11px] font-normal text-white/75">
              ({formatPrice(activeColor.price)})
            </span>
          </div>

          {/* Dual Action CTAs: Buy Now & Add to Cart */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={handleBuyNow}
              className={`py-3 px-4 rounded-full ${activeColor.accentBtnBg} ${activeColor.accentBtnText} font-bold text-xs shadow-lg shadow-black/25 text-center transition-transform active:scale-95 cursor-pointer`}
            >
              Buy Now
            </button>

            <button
              onClick={handleAddToCart}
              className="py-3 px-4 rounded-full bg-[#f4f4f5] hover:bg-white text-neutral-950 font-bold text-xs shadow-lg shadow-black/25 flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
            >
              <span>Add to Cart</span>
              <ShoppingBag className="w-3.5 h-3.5 text-neutral-900" />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. DESKTOP STUDIO EXPERIENCE (>= md) — Exactly Matches media_1789700290839.jpg
          ========================================================================= */}
      <div
        className="hidden md:flex min-h-screen w-full text-white flex-col justify-between relative overflow-hidden transition-all duration-700"
        style={{
          background: activeColor.desktopBg,
        }}
      >
        {/* Ambient Top Shadow */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/50 pointer-events-none" />

        {/* Top Navbar */}
        <header className="relative z-30 max-w-7xl mx-auto px-8 w-full h-22 flex items-center justify-between">
          {/* Brand Logo with Coat Hanger */}
          <BrandLogo href="/" size="md" />

          {/* Center Capsule Pill Navigation */}
          <nav className="flex items-center gap-1 p-1 rounded-full bg-neutral-900/80 border border-neutral-800/80 text-xs font-semibold backdrop-blur-md shadow-lg">
            <Link
              href="/"
              className="px-5 py-2 rounded-full text-neutral-400 hover:text-white transition-colors"
            >
              Home
            </Link>
            <Link
              href="/category/t-shirts"
              className="px-5 py-2 rounded-full bg-white text-neutral-950 font-bold shadow-md transition-all"
            >
              Tshirt
            </Link>
            <Link
              href="/category/hoodies"
              className="px-5 py-2 rounded-full text-neutral-400 hover:text-white transition-colors"
            >
              Hoodies
            </Link>
            <Link
              href="/category/sweatshirts"
              className="px-5 py-2 rounded-full text-neutral-400 hover:text-white transition-colors"
            >
              Sweatshirts
            </Link>
            <Link
              href="/shop"
              className="px-5 py-2 rounded-full text-neutral-400 hover:text-white transition-colors"
            >
              About Us
            </Link>
          </nav>

          {/* Right Actions: User Account & Notification Bell with red badge */}
          <div className="flex items-center gap-4 text-neutral-300">
            <Link
              href="/account"
              className="p-2.5 rounded-full hover:bg-neutral-800/60 transition-colors"
              title="My Account"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              href="/account/notifications"
              className="p-2.5 rounded-full hover:bg-neutral-800/60 transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                4
              </span>
            </Link>

            <button
              onClick={openCart}
              className="p-2.5 rounded-full hover:bg-neutral-800/60 transition-colors relative cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white text-neutral-950 text-[10px] font-bold flex items-center justify-center shadow-md">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* 3-Column Studio Split Stage */}
        <main className="relative z-20 max-w-7xl mx-auto px-8 w-full flex-1 grid grid-cols-12 gap-8 items-center py-6">
          {/* ========================================================
              LEFT COLUMN: Editorial Headline & Social Links
              ======================================================== */}
          <div className="col-span-4 flex flex-col justify-between h-[470px] py-4">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-5xl font-serif font-bold text-white leading-[1.18] tracking-tight drop-shadow-md">
                Wear Confidence
                <br />
                Define Your Style.
              </h1>

              <p className="text-xs lg:text-sm text-neutral-300 max-w-xs leading-relaxed drop-shadow-sm">
                {activeColor.description}
              </p>

              <div>
                <button
                  onClick={handleBuyNow}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-neutral-950 font-bold text-xs hover:bg-neutral-200 transition-all shadow-xl hover:scale-105 cursor-pointer"
                >
                  <span>Get the look</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Social Icons at Bottom Left */}
            <div className="flex items-center gap-5 text-neutral-300">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="X (Twitter)">
                <XTwitterIcon className="w-4 h-4" />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="TikTok">
                <TikTokIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* ========================================================
              CENTER COLUMN: Suspended Floating Garment & Slogan
              ======================================================== */}
          <div className="col-span-5 flex flex-col items-center justify-center relative">
            <div className="relative flex flex-col items-center">
              {/* Main Suspended Garment on Teak Hanger */}
              <div className="transition-all duration-700 hover:scale-103 cursor-pointer" onClick={handleNext}>
                <HangerGarment color={activeColor.key} size="xl" shadow={true} />
              </div>

              {/* Slogan underneath center stage */}
              <div className="mt-8 text-center space-y-1 drop-shadow-md">
                <p className="font-serif text-lg text-neutral-200 tracking-wider">
                  Dress Better.
                </p>
                <p className="font-serif text-lg text-neutral-200 tracking-wider">
                  Feel Better.
                </p>
              </div>

              {/* Right Navigation Arrow Circle Button */}
              <button
                onClick={handleNext}
                className="absolute -right-4 bottom-12 w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-white text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110 cursor-pointer backdrop-blur-sm"
                aria-label="Next garment colorway"
                title={`Next: ${upcomingColor.name}`}
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN: Pricing, 7-Color Palette & Circular Sizes
              ======================================================== */}
          <div className="col-span-3 flex flex-col justify-between h-[470px] py-4 pl-4">
            <div className="space-y-5">
              {/* Pricing Section */}
              <div className="space-y-1">
                <div className="text-3xl font-extrabold text-white font-mono tracking-tight drop-shadow-md">
                  {activeColor.currencyFormat}
                </div>
                {activeColor.compareFormat && (
                  <div className="text-base text-neutral-400 line-through font-mono font-bold">
                    {activeColor.compareFormat}
                  </div>
                )}
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {activeColor.name}
                </p>
              </div>

              {/* 7-Colorway Quick Swatch Palette */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                  Select Colorway ({COLORWAYS.length})
                </label>
                <div className="flex items-center gap-2">
                  {COLORWAYS.map((c, idx) => {
                    const isSelected = activeIdx === idx;
                    return (
                      <button
                        key={c.id}
                        onClick={() => setActiveIdx(idx)}
                        className={`w-6 h-6 rounded-full transition-all cursor-pointer relative ${
                          isSelected
                            ? "ring-2 ring-white ring-offset-2 ring-offset-neutral-950 scale-110"
                            : "opacity-75 hover:opacity-100 hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Choose your size */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-neutral-300">
                  Choose your size
                </label>

                {/* 4 Circular Size Selector Pills */}
                <div className="flex items-center gap-2.5">
                  {AVAILABLE_SIZES.map((sz) => {
                    const isSelected = selectedSize === sz;
                    return (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        className={`w-11 h-11 rounded-full font-black text-xs uppercase flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? "bg-white text-neutral-950 scale-110 shadow-xl"
                            : "bg-black/60 text-white border border-white/20 hover:border-white/50 backdrop-blur-sm"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1 max-w-[210px]">
                <button
                  onClick={handleAddToCart}
                  className="w-full py-2.5 px-4 rounded-full bg-black/40 hover:bg-black/60 border border-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 backdrop-blur-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  className={`w-full py-2.5 px-4 rounded-full ${activeColor.accentBtnBg} ${activeColor.accentBtnText} text-xs font-extrabold transition-all cursor-pointer shadow-xl shadow-black/20`}
                >
                  Buy Now
                </button>
              </div>
            </div>

            {/* Bottom-Right: Miniature Next Colorway Hanging Garment */}
            <div
              onClick={handleNext}
              className="self-end cursor-pointer group flex flex-col items-center transition-transform hover:scale-105"
              title={`Next: ${upcomingColor.name}`}
            >
              <div className="w-16 h-20 flex items-center justify-center drop-shadow-xl">
                <HangerGarment color={upcomingColor.key} size="sm" shadow={true} />
              </div>
              <span className="text-[10px] text-neutral-300 font-semibold group-hover:text-white transition-colors mt-1">
                {upcomingColor.label}
              </span>
            </div>
          </div>
        </main>

        <footer className="relative z-20 max-w-7xl mx-auto px-8 w-full py-3 text-center text-xs text-white/50 border-t border-white/10">
          Wearlo Exclusive Drops • Made for Comfort and Everyday Expression
        </footer>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-neutral-950 border-r border-neutral-800 p-6 flex flex-col justify-between text-white shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-850">
                <BrandLogo href="/" size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-2 text-sm font-medium">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl bg-white/10 text-white font-bold"
                >
                  Home
                </Link>
                <Link
                  href="/category/t-shirts"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  T-Shirts
                </Link>
                <Link
                  href="/category/hoodies"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  Hoodies
                </Link>
                <Link
                  href="/category/sweatshirts"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  Sweatshirts
                </Link>
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  Shop Catalog
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  Track Order
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  My Account
                </Link>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Added to Bag Toast Notification */}
      {addedToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-neutral-900 border border-emerald-500/40 text-white shadow-2xl flex items-center gap-3 animate-bounce">
          <div className="w-8 h-8 rounded-full bg-emerald-500 text-neutral-950 flex items-center justify-center">
            <Check className="w-5 h-5 font-bold" />
          </div>
          <div>
            <p className="text-xs font-bold">Added to Shopping Bag!</p>
            <p className="text-[11px] text-neutral-400">
              {activeColor.name} • Size {selectedSize}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
