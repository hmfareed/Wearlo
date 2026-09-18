import React from "react";
import Link from "next/link";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { InteractiveStage, type HeroProduct } from "@/components/storefront/InteractiveStage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ShieldCheck, Truck, Sparkles, ArrowRight, Shirt, Image as ImageIcon } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Variant } from "@/models/Variant";

interface CategoryReferenceItem {
  name: string;
  slug: string;
  productCount: string;
  image: string;
}

const CATEGORIES_REFERENCE: CategoryReferenceItem[] = [
  {
    name: "T-Shirts",
    slug: "t-shirts",
    productCount: "124 products",
    image: "/images/categories/t-shirts.jpg",
  },
  {
    name: "Shirts",
    slug: "shirts",
    productCount: "86 products",
    image: "/images/categories/shirts.jpg",
  },
  {
    name: "Hoodies & Sweatshirts",
    slug: "hoodies",
    productCount: "68 products",
    image: "/images/categories/hoodies-and-sweatshirts.jpg",
  },
  {
    name: "Trousers",
    slug: "trousers",
    productCount: "72 products",
    image: "/images/categories/trousers.jpg",
  },
  {
    name: "Jeans",
    slug: "jeans",
    productCount: "56 products",
    image: "/images/categories/jeans.jpg",
  },
  {
    name: "Joggers",
    slug: "joggers",
    productCount: "48 products",
    image: "/images/categories/joggers.jpg",
  },
  {
    name: "Shorts",
    slug: "shorts",
    productCount: "38 products",
    image: "/images/categories/shorts.jpg",
  },
  {
    name: "Jackets & Outerwear",
    slug: "jackets",
    productCount: "42 products",
    image: "/images/categories/jackets-and-outerwear.jpg",
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectDB();
  const rawCategories = await Category.find({ isActive: true })
    .sort({ createdAt: 1 })
    .lean();

  // Map dynamic DB categories with actual active product counts
  const displayCategories =
    rawCategories.length > 0
      ? await Promise.all(
          rawCategories.map(async (cat: any) => {
            const count = await Product.countDocuments({
              category: cat._id,
              status: "ACTIVE",
            });

            const ref = CATEGORIES_REFERENCE.find(
              (r) =>
                r.slug === cat.slug ||
                r.name.toLowerCase() === cat.name.toLowerCase()
            );

            const imgSrc =
              cat.image && cat.image.includes("/images/categories/")
                ? cat.image.replace("/images/categories/", "/images/categories/zero/").replace("/zero/zero/", "/zero/")
                : cat.image || (ref ? ref.image : `/images/categories/zero/${cat.slug}.jpg`);

            return {
              _id: String(cat._id),
              name: cat.name as string,
              slug: cat.slug as string,
              productCount: `${count} ${count === 1 ? "product" : "products"}`,
              image: imgSrc,
            };
          })
        )
      : CATEGORIES_REFERENCE.map((ref) => ({
          _id: ref.slug,
          name: ref.name,
          slug: ref.slug,
          productCount: "0 products",
          image: ref.image,
        }));

  // Hero: real ACTIVE products with ACTIVE variants (featured first, then newest).
  // These drive the InteractiveStage showcase so admin-added products appear on home.
  const rawProducts = await Product.find({ status: "ACTIVE" })
    .sort({ featured: -1, createdAt: -1 })
    .limit(10)
    .lean();

  const heroProducts: HeroProduct[] = (
    await Promise.all(
      rawProducts.map(async (prod) => {
        const variants = await Variant.find({
          productId: prod._id,
          status: "ACTIVE",
        })
          .lean();
        if (variants.length === 0) return null;
        return {
          _id: String(prod._id),
          name: prod.name,
          slug: prod.slug,
          description: prod.description || "",
          images: prod.images || [],
          variants: variants.map((v) => ({
            _id: String(v._id),
            sku: v.sku,
            size: v.size,
            color: v.color,
            price: v.price,
            ...(v.compareAtPrice != null ? { compareAtPrice: v.compareAtPrice } : {}),
            stock: v.stock,
            ...(v.image ? { image: v.image } : {}),
          } as HeroProduct["variants"][number])),
        };
      })
    )
  ).filter((p): p is HeroProduct => p !== null);

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <CartDrawer />

        {/* Hero: Interactive Garment Showcase Stage matching mockups */}
        <InteractiveStage products={heroProducts} />

        {/* Shop By Category Section */}
        <section className="py-14 md:py-20 w-full bg-neutral-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">
                  CATEGORIES
                </p>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                  Shop By Category
                </h2>
                <p className="text-xs md:text-sm text-neutral-400 mt-2 max-w-2xl leading-relaxed">
                  Organize your store with well-structured categories, Each category includes images, descriptions, SEO settings and product organization.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 font-semibold text-xs transition-all shadow-sm"
                >
                  <span>Explore Full Catalog</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Grid: Categories */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
              {displayCategories.map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  href={`/category/${cat.slug}`}
                  className="group relative block rounded-2xl overflow-hidden border border-neutral-800/80 bg-neutral-900 transition-all duration-300 hover:border-neutral-700 hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                >
                  <div className="aspect-[384/308] w-full relative overflow-hidden bg-neutral-950">
                    <img
                      src={cat.image}
                      alt={`${cat.name} - ${cat.productCount}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-950/20 to-transparent flex flex-col justify-end p-3.5 pointer-events-none">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white drop-shadow-sm group-hover:text-amber-400 transition-colors truncate">
                          {cat.name}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/70 text-neutral-300 border border-neutral-700/80 shrink-0">
                          {cat.productCount}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="sr-only">
                    {cat.name} - {cat.productCount}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Value Propositions */}
        <section className="py-14 border-y border-neutral-900 bg-neutral-925">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Nationwide Ghana Delivery</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Prompt courier fulfillment across Accra, Tema, Kumasi, Takoradi &amp; Tamale.
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center md:items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">280+ GSM Heavyweight Cotton</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Engineered luxury streetwear fabric that retains shape and structure.
                </p>
              </div>
            </div>

            <div className="flex flex-col md:flex-row items-center md:items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Verified Paystack Security</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Pay securely with Mobile Money (MTN, Telecel, AT) or Visa/Mastercard.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-neutral-950 border-t border-neutral-900 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-neutral-500">
            <BrandLogo href="/" size="sm" />
            <div className="flex items-center gap-6">
              <Link href="/shop" className="hover:text-white transition-colors">
                Catalog
              </Link>
              <Link href="/track-order" className="hover:text-white transition-colors">
                Track Order
              </Link>
              <Link href="/auth/login" className="hover:text-white transition-colors">
                Sign In
              </Link>
              <Link href="/admin/login" className="hover:text-amber-400 transition-colors">
                Admin Portal
              </Link>
            </div>
            <p>© {new Date().getFullYear()} Wearlo Apparel Ltd. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}
