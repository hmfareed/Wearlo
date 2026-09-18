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
  ShoppingCart,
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
    id: "black",
    key: "black",
    name: "Black Plain T-shirt",
    label: "Noir Black",
    slug: "black-plain-tshirt",
    hex: "#18181c",
    mobileBg: "from-[#2e2e36] via-[#1c1c22] to-[#0a0a0c]",
    desktopBg:
      "radial-gradient(ellipse at 50% 45%, #383842 0%, #1c1c22 45%, #0a0a0d 100%)",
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
    id: "yellow",
    key: "yellow",
    name: "Yellow Plain T-shirt",
    label: "Golden Yellow",
    slug: "yellow-plain-tshirt",
    hex: "#eab308",
    mobileBg: "from-[#f59e0b] via-[#d97706] to-[#451a03]",
    desktopBg:
      "radial-gradient(ellipse at 50% 45%, #eab308 0%, #a16207 45%, #451a03 100%)",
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
    id: "white",
    key: "white",
    name: "White Plain T-shirt",
    label: "Optic White",
    slug: "white-plain-tshirt",
    hex: "#f8fafc",
    mobileBg: "from-[#64748b] via-[#475569] to-[#1e293b]",
    desktopBg:
      "radial-gradient(ellipse at 50% 45%, #94a3b8 0%, #475569 50%, #1e293b 100%)",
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
    id: "red",
    key: "red",
    name: "Red Plain T-shirt",
    label: "Bold Red",
    slug: "red-plain-tshirt",
    hex: "#e1144b",
    mobileBg: "from-[#ff2a6d] via-[#e1144b] to-[#750420]",
    desktopBg:
      "radial-gradient(ellipse at 50% 45%, #ff2a6d 0%, #e1144b 45%, #750420 100%)",
    accentBtnBg: "bg-[#ff1a53] hover:bg-[#e00f44]",
    accentBtnText: "text-white",
    price: 150,
    compareAtPrice: 180,
    currencyFormat: "#15,000",
    compareFormat: "#18,000",
    description:
      "Soft, oversized cotton T-shirt in a bold raspberry pink shade, featuring a relaxed fit and a clean, minimalist design for everyday wear.",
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
      "radial-gradient(ellipse at 50% 45%, #8c5338 0%, #5c2d17 45%, #260d01 100%)",
    accentBtnBg: "bg-[#8c5338] hover:bg-[#6e3f28]",
    accentBtnText: "text-white",
    price: 130,
    compareAtPrice: 160,
    currencyFormat: "#13,000",
    compareFormat: "#16,000",
    description:
      "Rich earth-toned heavyweight tee. Garment-dyed for a vintage patina and ultra-soft hand feel that drapes effortlessly.",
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
      "radial-gradient(ellipse at 50% 45%, #f97316 0%, #c2410c 45%, #431407 100%)",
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
      "radial-gradient(ellipse at 50% 45%, #22c55e 0%, #15803d 45%, #052e16 100%)",
    accentBtnBg: "bg-[#22c55e] hover:bg-[#16a34a]",
    accentBtnText: "text-neutral-950",
    price: 140,
    compareAtPrice: 170,
    currencyFormat: "#14,000",
    compareFormat: "#17,000",
    description:
      "Deep forest pine heavyweight tee. Organic combed cotton with an earthy botanical tone for sophisticated everyday styling.",
  },
];

// ---------------------------------------------------------------------------
// Dynamic product-color theming.
// The stage backdrop + accent buttons follow the active product's variant color
// (matched by color name), so the system matches whatever the admin adds.
// ---------------------------------------------------------------------------
interface ProductTheme {
  mobileBg: string;
  desktopBg: string;
  accentBtnBg: string;
  accentBtnText: string;
}

const PRODUCT_THEMES: Record<string, ProductTheme> = {
  black: {
    mobileBg: "from-[#2e2e36] via-[#1c1c22] to-[#0a0a0c]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #383842 0%, #1c1c22 45%, #0a0a0d 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
  },
  white: {
    mobileBg: "from-[#64748b] via-[#475569] to-[#1e293b]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #94a3b8 0%, #475569 50%, #1e293b 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
  },
  red: {
    mobileBg: "from-[#ff2a6d] via-[#e1144b] to-[#750420]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #ff2a6d 0%, #e1144b 45%, #750420 100%)",
    accentBtnBg: "bg-[#ff1a53] hover:bg-[#e00f44]",
    accentBtnText: "text-white",
  },
  yellow: {
    mobileBg: "from-[#f59e0b] via-[#d97706] to-[#451a03]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #eab308 0%, #a16207 45%, #451a03 100%)",
    accentBtnBg: "bg-[#f59e0b] hover:bg-[#d97706]",
    accentBtnText: "text-neutral-950",
  },
  brown: {
    mobileBg: "from-[#8c5338] via-[#6e3f28] to-[#260d01]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #8c5338 0%, #5c2d17 45%, #260d01 100%)",
    accentBtnBg: "bg-[#8c5338] hover:bg-[#6e3f28]",
    accentBtnText: "text-white",
  },
  orange: {
    mobileBg: "from-[#f97316] via-[#ea580c] to-[#7c2d12]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #f97316 0%, #c2410c 45%, #431407 100%)",
    accentBtnBg: "bg-[#ea580c] hover:bg-[#c2410c]",
    accentBtnText: "text-white",
  },
  green: {
    mobileBg: "from-[#22c55e] via-[#16a34a] to-[#052e16]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #22c55e 0%, #15803d 45%, #052e16 100%)",
    accentBtnBg: "bg-[#22c55e] hover:bg-[#16a34a]",
    accentBtnText: "text-neutral-950",
  },
  blue: {
    mobileBg: "from-[#60a5fa] via-[#2563eb] to-[#172554]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #60a5fa 0%, #1e40af 45%, #172554 100%)",
    accentBtnBg: "bg-[#3b82f6] hover:bg-[#2563eb]",
    accentBtnText: "text-white",
  },
  navy: {
    mobileBg: "from-[#475569] via-[#1e293b] to-[#020617]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #475569 0%, #1e293b 50%, #020617 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
  },
  pink: {
    mobileBg: "from-[#f9a8d4] via-[#db2777] to-[#500724]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #f9a8d4 0%, #be185d 45%, #500724 100%)",
    accentBtnBg: "bg-[#ec4899] hover:bg-[#db2777]",
    accentBtnText: "text-white",
  },
  purple: {
    mobileBg: "from-[#c4b5fd] via-[#7c3aed] to-[#2e1065]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #c4b5fd 0%, #6d28d9 45%, #2e1065 100%)",
    accentBtnBg: "bg-[#8b5cf6] hover:bg-[#7c3aed]",
    accentBtnText: "text-white",
  },
  gray: {
    mobileBg: "from-[#9ca3af] via-[#4b5563] to-[#111827]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #9ca3af 0%, #374151 45%, #111827 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
  },
  beige: {
    mobileBg: "from-[#e3d3ae] via-[#a89060] to-[#3a2f1d]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #f5eeda 0%, #a89060 45%, #3a2f1d 100%)",
    accentBtnBg: "bg-[#e7d8b7] hover:bg-[#d9c69a]",
    accentBtnText: "text-neutral-950",
  },
  maroon: {
    mobileBg: "from-[#ef4444] via-[#7f1d1d] to-[#1c0505]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #ef4444 0%, #7f1d1d 45%, #1c0505 100%)",
    accentBtnBg: "bg-[#991b1b] hover:bg-[#7f1d1d]",
    accentBtnText: "text-white",
  },
  teal: {
    mobileBg: "from-[#5eead4] via-[#0f766e] to-[#042f2e]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #5eead4 0%, #0f766e 45%, #042f2e 100%)",
    accentBtnBg: "bg-[#14b8a6] hover:bg-[#0d9488]",
    accentBtnText: "text-neutral-950",
  },
};

// Ordered keyword groups — first match wins (specific shades before base hues).
const THEME_KEYWORDS: { theme: string; keywords: string[] }[] = [
  { theme: "navy", keywords: ["navy", "midnight"] },
  { theme: "beige", keywords: ["beige", "cream", "nude", "tan", "khaki", "sand"] },
  { theme: "maroon", keywords: ["maroon", "burgundy", "wine", "oxblood"] },
  { theme: "pink", keywords: ["pink", "rose", "peach", "magenta", "fuchsia"] },
  { theme: "purple", keywords: ["purple", "violet", "lavender", "plum", "lilac"] },
  { theme: "teal", keywords: ["teal", "turquoise", "cyan", "aqua"] },
  { theme: "blue", keywords: ["blue", "denim", "indigo", "royal", "sky", "cobalt"] },
  { theme: "gray", keywords: ["grey", "gray", "ash", "slate", "silver", "graphite", "charcoal"] },
  { theme: "white", keywords: ["white", "optic", "ivory", "off-white", "offwhite"] },
  { theme: "black", keywords: ["black", "noir", "jet", "onyx"] },
  { theme: "yellow", keywords: ["yellow", "gold", "mustard"] },
  { theme: "orange", keywords: ["orange", "terracotta", "rust", "coral", "burnt"] },
  { theme: "brown", keywords: ["brown", "chocolate", "coffee", "mocha", "cocoa"] },
  { theme: "green", keywords: ["green", "forest", "emerald", "olive", "army", "lime", "mint", "sage", "pine"] },
  { theme: "red", keywords: ["red", "scarlet", "crimson", "raspberry"] },
];

function getProductTheme(colorName: string | undefined): ProductTheme {
  const normalized = (colorName || "").toLowerCase();
  for (const group of THEME_KEYWORDS) {
    if (group.keywords.some((k) => normalized.includes(k))) {
      return PRODUCT_THEMES[group.theme];
    }
  }
  return {
    mobileBg: "from-[#3f3f46] via-[#18181b] to-[#09090b]",
    desktopBg: "radial-gradient(ellipse at 50% 45%, #3f3f46 0%, #18181b 45%, #09090b 100%)",
    accentBtnBg: "bg-white hover:bg-neutral-200",
    accentBtnText: "text-neutral-950",
  };
}

// Fallback size pills for the mock (no-product) showcase
const AVAILABLE_SIZES = ["Xl", "2xl", "3xl", "4xl"];

// Format size chips matching reference styling (e.g., "Xl", "2xl", "3xl", "4xl", "M", "L")
function formatSizePill(sz: string): string {
  const s = sz.trim();
  const lower = s.toLowerCase();
  if (lower === "xl") return "Xl";
  if (lower.includes("xl")) return lower;
  if (lower === "xs") return "Xs";
  return s.toUpperCase();
}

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

export interface HeroVariant {
  _id: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image?: string;
}

export interface HeroProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  images: string[];
  variants: HeroVariant[];
}

const GARMENT_KEYS = ["red", "black", "white", "yellow", "orange", "green", "brown"];

function mapToGarmentKey(color: string): GarmentColor {
  const normalized = (color || "").toLowerCase();
  for (const key of GARMENT_KEYS) {
    if (normalized.includes(key)) return key as GarmentColor;
  }
  return "black";
}

export function InteractiveStage({ products }: { products?: HeroProduct[] }) {
  const router = useRouter();
  const { totalItems, addItem, openCart } = useCart();

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColorName, setSelectedColorName] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  // Real admin products (ACTIVE + has variants). Falls back to mock colorways when empty.
  const realProducts = (products ?? []).filter((p) => p.variants && p.variants.length > 0);
  const hasRealProducts = realProducts.length > 0;
  const slideCount = hasRealProducts ? realProducts.length : COLORWAYS.length;
  const safeIdx = slideCount > 0 ? activeIdx % slideCount : 0;

  const activeProduct: HeroProduct | undefined = hasRealProducts ? realProducts[safeIdx] : undefined;
  const upcomingProduct: HeroProduct | undefined = hasRealProducts
    ? realProducts[(safeIdx + 1) % realProducts.length]
    : undefined;

  // Real-product derived selection (defaults to first color/size, resets on slide change)
  const realColors: string[] = activeProduct
    ? Array.from(new Set(activeProduct.variants.map((v) => v.color)))
    : [];
  const effectiveColor = selectedColorName && realColors.includes(selectedColorName)
    ? selectedColorName
    : realColors[0] || "";
  const realColorVariants: HeroVariant[] = activeProduct
    ? activeProduct.variants.filter((v) => v.color === effectiveColor)
    : [];
  const realSizes = Array.from(new Set(realColorVariants.map((v) => v.size)));
  const effectiveSize = selectedSize && realSizes.includes(selectedSize)
    ? selectedSize
    : realSizes[0] || "";
  const activeVariant: HeroVariant | undefined = realColorVariants.find(
    (v) => v.size === effectiveSize
  ) || realColorVariants[0];
  const isRealOutOfStock = hasRealProducts && (!activeVariant || activeVariant.stock <= 0);
  const realImage = activeVariant?.image || activeProduct?.images?.[0];
  const upcomingImage = upcomingProduct
    ? upcomingProduct.variants[0]?.image || upcomingProduct.images?.[0]
    : undefined;

  const activeColor = COLORWAYS[safeIdx % COLORWAYS.length];
  const upcomingIdx = (safeIdx + 1) % COLORWAYS.length;
  const upcomingColor = COLORWAYS[upcomingIdx];

  // Display values: real product when available, else mock colorway (unchanged look)
  const displayName = hasRealProducts && activeProduct ? activeProduct.name : activeColor.name;
  const displayDescription = hasRealProducts && activeProduct
    ? activeProduct.description
    : activeColor.description;
  const displayPrice = hasRealProducts && activeVariant ? activeVariant.price : activeColor.price;
  const displayCompare = hasRealProducts && activeVariant
    ? activeVariant.compareAtPrice
    : activeColor.compareAtPrice;
  const displaySizes: string[] = hasRealProducts ? realSizes : AVAILABLE_SIZES;
  const displayEffectiveSize = hasRealProducts ? effectiveSize : selectedSize || "Xl";
  // Stage follows the active product's color: backdrop + accents adapt per
  // product (and per color selected within a product). Mock mode keeps its
  // per-colorway look unchanged.
  const activeTheme: ProductTheme = hasRealProducts
    ? getProductTheme(effectiveColor || activeVariant?.color)
    : {
        mobileBg: activeColor.mobileBg,
        desktopBg: activeColor.desktopBg,
        accentBtnBg: activeColor.accentBtnBg,
        accentBtnText: activeColor.accentBtnText,
      };
  const displayMobileBg = activeTheme.mobileBg;
  const displayDesktopBg = activeTheme.desktopBg;
  const displayAccentBg = activeTheme.accentBtnBg;
  const displayAccentText = activeTheme.accentBtnText;

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % slideCount);
    setSelectedColorName("");
    setSelectedSize("");
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + slideCount) % slideCount);
    setSelectedColorName("");
    setSelectedSize("");
  };

  const handleAddToCart = () => {
    if (hasRealProducts) {
      if (!activeProduct || !activeVariant || activeVariant.stock <= 0) return;
      addItem({
        productId: activeProduct._id,
        productName: activeProduct.name,
        variantId: activeVariant._id,
        sku: activeVariant.sku,
        size: activeVariant.size,
        color: activeVariant.color,
        price: activeVariant.price,
        stock: activeVariant.stock,
        image: activeVariant.image || activeProduct.images[0],
      });
    } else {
      const mockSize = selectedSize || "Xl";
      addItem({
        productId: activeColor.id,
        productName: activeColor.name,
        variantId: `${activeColor.id}-${mockSize.toLowerCase()}`,
        sku: `WL-${activeColor.id.toUpperCase()}-${mockSize}`,
        size: mockSize,
        color: activeColor.label,
        price: activeColor.price,
        stock: 25,
        image: undefined,
      });
    }

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleBuyNow = () => {
    if (hasRealProducts && (!activeVariant || activeVariant.stock <= 0)) return;
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="relative w-full overflow-hidden transition-colors duration-700">
      {/* =========================================================================
          1. MOBILE STUDIO EXPERIENCE (< md) — Exactly Matches media_1789700281419.jpg
          ========================================================================= */}
      <div
        className={`md:hidden min-h-screen w-full bg-gradient-to-b ${displayMobileBg} text-white flex flex-col justify-start p-4 pb-8 transition-all duration-700 relative`}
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

          {/* Editorial Serif Header */}
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white drop-shadow-md truncate max-w-[55%] text-center">
            {hasRealProducts && activeProduct ? displayName : "T-shirt"}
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

        {/* Mobile Main Stage: Left Rail + Center Suspended Garment & Details */}
        <div className="relative z-10 grid grid-cols-12 items-start pt-2 pb-2 gap-x-2">
          {/* Left Vertical Colorway Rail (Miniature Garment Colorways) */}
          <div className="col-span-4 flex flex-col gap-4 z-20 pr-1 max-h-[560px] overflow-y-auto no-scrollbar py-1">
            {hasRealProducts && activeProduct
              ? realProducts
                  .filter((p) => p._id !== activeProduct._id)
                  .map((p) => {
                    const thumb = p.variants[0]?.image || p.images?.[0];
                    return (
                      <button
                        key={p._id}
                        onClick={() => {
                          const idx = realProducts.findIndex((item) => item._id === p._id);
                          if (idx !== -1) {
                            setActiveIdx(idx);
                            setSelectedColorName("");
                            setSelectedSize("");
                          }
                        }}
                        className="flex flex-col items-center text-center group cursor-pointer transition-transform active:scale-90"
                      >
                        <div className="w-[92px] h-[108px] flex items-center justify-center drop-shadow-md group-hover:scale-105 transition-transform overflow-hidden bg-transparent">
                          {thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={thumb}
                              alt={p.name}
                              className="w-full h-full object-contain bg-transparent"
                              style={{ filter: "drop-shadow(0 10px 16px rgba(0,0,0,0.5))" }}
                            />
                          ) : (
                            <HangerGarment
                              color={mapToGarmentKey(p.variants[0]?.color || "")}
                              size="sm"
                              shadow={false}
                              idPrefix={`mob-rail-${p._id}`}
                            />
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-white/95 leading-tight mt-1 drop-shadow max-w-[100px]">
                          {p.name}
                        </span>
                      </button>
                    );
                  })
              : COLORWAYS.filter((c) => c.id !== activeColor.id).map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  const idx = COLORWAYS.findIndex((item) => item.id === c.id);
                  if (idx !== -1) setActiveIdx(idx);
                }}
                className="flex flex-col items-center text-center group cursor-pointer transition-transform active:scale-90"
              >
                <div className="w-[92px] h-[108px] flex items-center justify-center drop-shadow-md group-hover:scale-105 transition-transform overflow-hidden bg-transparent">
                  <span className="scale-[1.45]">
                    <HangerGarment color={c.key} size="sm" shadow={false} idPrefix={`mob-rail-${c.id}`} />
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-white/95 leading-tight mt-1 drop-shadow max-w-[100px]">
                  {c.name}
                </span>
              </button>
            ))}
          </div>

          {/* Center Stage: Floating Suspended Garment + Details immediately below */}
          <div className="col-span-8 relative flex flex-col items-center justify-start">
            {/* Suspended T-shirt Garment */}
            <div className="transition-all duration-700 transform scale-95 sm:scale-105">
              {hasRealProducts && activeProduct ? (
                realImage ? (
                  <div className="flex flex-col items-center bg-transparent">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={realImage}
                      alt={displayName}
                      className="w-full max-w-[240px] max-h-[280px] h-auto object-contain bg-transparent"
                      style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.5))" }}
                    />
                    <div className="rounded-[100%] bg-black/40 blur-md pointer-events-none mt-1 h-2.5 w-[65%]" />
                  </div>
                ) : (
                  <HangerGarment
                    color={mapToGarmentKey(activeVariant?.color || "")}
                    size="lg"
                    shadow={true}
                    idPrefix="mob-center"
                  />
                )
              ) : (
                <HangerGarment color={activeColor.key} size="lg" shadow={true} idPrefix="mob-center" />
              )}
            </div>

            {/* Mobile Details Section — sits directly below the shirt */}
            <div className="w-full space-y-2.5 pt-2">
              {/* Top Chevrons Row (< on left, > on right) matching reference */}
              <div className="flex items-center justify-between w-full pb-0.5">
                <button
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-full border border-white/60 bg-white/10 text-white flex items-center justify-center backdrop-blur-sm hover:bg-white/20 transition-all cursor-pointer active:scale-90"
                  aria-label="Previous product or colorway"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                </button>
                <button
                  onClick={handleNext}
                  className="w-9 h-9 rounded-full border border-white/60 bg-white/10 text-white flex items-center justify-center backdrop-blur-sm hover:bg-white/20 transition-all cursor-pointer active:scale-90"
                  aria-label="Next product or colorway"
                >
                  <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>

              {/* Color selector (real products with multiple colors) */}
              {hasRealProducts && realColors.length > 1 && (
                <div className="space-y-1.5">
                  <h2 className="text-xs font-semibold text-white tracking-normal">
                    Color: {effectiveColor}
                  </h2>
                  <div className="flex items-center gap-2 flex-wrap">
                    {realColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setSelectedColorName(c);
                          setSelectedSize("");
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          c === effectiveColor
                            ? "bg-white text-neutral-950 shadow-sm"
                            : "bg-black/50 text-white border border-white/20 hover:bg-black/70"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Select Size Header & Circular Pills */}
              <div className="space-y-2">
                <h2 className="text-sm font-semibold text-white tracking-normal">
                  Select Size
                </h2>

                {/* Circular Size Pills (active white circle, rest black circles) */}
                <div className="flex items-center gap-2.5 flex-nowrap">
                  {displaySizes.map((sz) => {
                    const isSelected = displayEffectiveSize === sz;
                    return (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        className={`w-11 h-11 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? "bg-white text-neutral-950 shadow-md"
                            : "bg-black/85 text-white hover:bg-black border border-white/10"
                        }`}
                      >
                        {formatSizePill(sz)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description Paragraph */}
              <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed font-normal">
                {displayDescription}
              </p>

              {/* Price */}
              <div className="text-sm sm:text-base font-bold text-white tracking-normal">
                {hasRealProducts ? formatPrice(displayPrice) : activeColor.currencyFormat}
              </div>
              {hasRealProducts && isRealOutOfStock && (
                <p className="text-[11px] font-bold text-rose-300">
                  Sold out in this size — try another size.
                </p>
              )}

              {/* Dual Action CTAs: Buy Now & Add to Cart */}
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={handleBuyNow}
                  disabled={hasRealProducts && isRealOutOfStock}
                  className={`py-3 px-3 rounded-full ${displayAccentBg} ${displayAccentText} font-bold text-xs sm:text-sm shadow-md text-center transition-transform active:scale-95 cursor-pointer border border-white/20 backdrop-blur-sm disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {hasRealProducts && isRealOutOfStock ? "Sold Out" : "Buy Now"}
                </button>

                <button
                  onClick={handleAddToCart}
                  disabled={hasRealProducts && isRealOutOfStock}
                  className="py-3 px-3 rounded-full bg-[#f4f4f5] hover:bg-white text-neutral-950 font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Add to Cart</span>
                  <ShoppingCart className="w-3.5 h-3.5 stroke-[2.2] text-neutral-900" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          2. DESKTOP STUDIO EXPERIENCE (>= md) — Exactly Matches media_1789700290839.jpg
          ========================================================================= */}
      <div
        className="hidden md:flex min-h-screen w-full text-white flex-col justify-between relative overflow-hidden transition-all duration-700"
        style={{
          background: displayDesktopBg,
          transition: "background 0.7s ease",
        }}
      >
        {/* Ambient Top Shadow */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/50 pointer-events-none" />

        {/* Top Navbar */}
        <header className="relative z-30 max-w-7xl mx-auto px-8 w-full h-22 flex items-center justify-between">
          {/* Brand Logo */}
          <BrandLogo href="/" size="md" priority />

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
                {displayDescription}
              </p>

              {hasRealProducts && activeProduct && (
                <Link
                  href={`/products/${activeProduct.slug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-white/60 hover:text-white transition-colors"
                >
                  <span>{displayName}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}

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
              {/* Main Suspended Garment */}
              <div className="transition-all duration-700 hover:scale-103 cursor-pointer" onClick={handleNext}>
                {hasRealProducts && activeProduct ? (
                  realImage ? (
                    <div className="flex flex-col items-center bg-transparent">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={realImage}
                        alt={displayName}
                        className="w-[330px] h-[410px] object-contain bg-transparent"
                        style={{ filter: "drop-shadow(0 30px 45px rgba(0,0,0,0.55))" }}
                      />
                      <div
                        className="rounded-[100%] bg-black/45 blur-md pointer-events-none mt-1"
                        style={{ width: 330 * 0.72, height: 410 * 0.08 }}
                      />
                    </div>
                  ) : (
                    <HangerGarment
                      color={mapToGarmentKey(activeVariant?.color || "")}
                      size="xl"
                      shadow={true}
                      idPrefix="desk-center"
                    />
                  )
                ) : (
                  <HangerGarment color={activeColor.key} size="xl" shadow={true} idPrefix="desk-center" />
                )}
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

              {/* Left Navigation Arrow Circle Button (Previous) */}
              <button
                onClick={handlePrev}
                className="absolute -left-4 bottom-12 w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-white text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110 cursor-pointer backdrop-blur-sm"
                aria-label="Previous garment colorway"
                title={`Previous colorway`}
              >
                <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
              </button>

              {/* Right Navigation Arrow Circle Button (Next) */}
              <button
                onClick={handleNext}
                className="absolute -right-4 bottom-12 w-11 h-11 rounded-full bg-black/60 border border-white/20 hover:border-white text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110 cursor-pointer backdrop-blur-sm"
                aria-label="Next garment colorway"
                title={hasRealProducts && upcomingProduct ? `Next: ${upcomingProduct.name}` : `Next: ${upcomingColor.name}`}
              >
                <ChevronRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN: Pricing, Circular Sizes & Pure Next Garment Preview
              ======================================================== */}
          <div className="col-span-3 flex flex-col justify-between h-[470px] py-4 pl-4">
            <div className="space-y-6">
              {/* Pricing Section */}
              <div className="space-y-1">
                <div className="text-3xl font-extrabold text-white font-mono tracking-tight drop-shadow-md">
                  {hasRealProducts ? formatPrice(displayPrice) : activeColor.currencyFormat}
                </div>
                {hasRealProducts ? (
                  displayCompare && (
                    <div className="text-base text-neutral-400 line-through font-mono font-bold">
                      {formatPrice(displayCompare)}
                    </div>
                  )
                ) : (
                  activeColor.compareFormat && (
                    <div className="text-base text-neutral-400 line-through font-mono font-bold">
                      {activeColor.compareFormat}
                    </div>
                  )
                )}
                <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {displayName}
                </p>
              </div>

              {/* Color selector (real products) */}
              {hasRealProducts && realColors.length > 1 && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-semibold text-neutral-300">
                    Color: {effectiveColor}
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {realColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setSelectedColorName(c);
                          setSelectedSize("");
                        }}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                          c === effectiveColor
                            ? "bg-white text-neutral-950"
                            : "bg-black/60 text-white border border-white/20 hover:border-white/50"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Choose your size */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-neutral-300">
                  Choose your size
                </label>

                {/* 4 Circular Size Selector Pills */}
                <div className="flex items-center gap-2.5">
                  {displaySizes.map((sz) => {
                    const isSelected = displayEffectiveSize === sz;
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
                  disabled={hasRealProducts && isRealOutOfStock}
                  className="w-full py-2.5 px-4 rounded-full bg-black/40 hover:bg-black/60 border border-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 backdrop-blur-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{hasRealProducts && isRealOutOfStock ? "Sold Out" : "Add to Bag"}</span>
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={hasRealProducts && isRealOutOfStock}
                  className={`w-full py-2.5 px-4 rounded-full ${displayAccentBg} ${displayAccentText} text-xs font-extrabold transition-all cursor-pointer shadow-xl shadow-black/20 disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {hasRealProducts && isRealOutOfStock ? "Sold Out" : "Buy Now"}
                </button>
              </div>
            </div>

            {/* Bottom-Right: Pure Next Colorway Hanging Garment (Completely unaffected by system background color) */}
            <div
              onClick={handleNext}
              className="self-end cursor-pointer group flex flex-col items-center transition-transform duration-300 hover:scale-110 active:scale-95 z-30"
              style={{ isolation: "isolate" }}
              title={hasRealProducts && upcomingProduct ? `Next: ${upcomingProduct.name}` : `Next: ${upcomingColor.name}`}
            >
              {hasRealProducts && upcomingProduct ? (
                upcomingImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={upcomingImage}
                    alt={upcomingProduct.name}
                    className="w-20 h-[102px] object-contain bg-transparent"
                    style={{ filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.55))" }}
                  />
                ) : (
                  <HangerGarment
                    color={mapToGarmentKey(upcomingProduct.variants[0]?.color || "")}
                    size="preview"
                    shadow={true}
                    idPrefix="desk-next-preview"
                  />
                )
              ) : (
                <HangerGarment
                  color={upcomingColor.key}
                  size="preview"
                  shadow={true}
                  idPrefix="desk-next-preview"
                />
              )}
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
              {displayName} • Size {hasRealProducts ? displayEffectiveSize : selectedSize || "Xl"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
