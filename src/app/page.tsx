import React from "react";
import Link from "next/link";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { InteractiveStage } from "@/components/storefront/InteractiveStage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ShieldCheck, Truck, Sparkles, ArrowRight, Shirt, Image as ImageIcon } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Category } from "@/models/Category";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectDB();
  const rawCategories = await Category.find({ isActive: true })
    .sort({ createdAt: 1 })
    .lean();

  // Serialize to plain objects (strip mongoose internals)
  const categories = rawCategories.map((cat: any) => ({
    _id: String(cat._id),
    name: cat.name as string,
    slug: cat.slug as string,
    description: (cat.description ?? "") as string,
    image: (cat.image ?? "") as string,
  }));

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <CartDrawer />

        {/* Hero: Interactive Garment Showcase Stage matching mockups */}
        <InteractiveStage />

        {/* Live Categories from DB */}
        <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-1">
                Curated Collections
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
                Shop By Category
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-neutral-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              <span>Explore full catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {categories.length === 0 ? (
            <div className="py-20 text-center space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900/40">
              <Shirt className="w-12 h-12 text-neutral-700 mx-auto" />
              <h3 className="text-base font-bold text-white">No collections yet</h3>
              <p className="text-xs text-neutral-400">
                Check back soon — new drops are on the way.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/category/${cat.slug}`}
                  className="group relative h-64 md:h-80 rounded-2xl overflow-hidden border border-neutral-800 flex flex-col justify-end p-5 transition-transform hover:-translate-y-1 shadow-lg"
                >
                  {cat.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-75 group-hover:brightness-90"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-neutral-900">
                      <ImageIcon className="w-10 h-10 text-neutral-700" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="relative z-10">
                    <h3 className="text-base md:text-lg font-bold text-white mt-0.5">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-[10px] text-white/70 mt-1 line-clamp-1">
                        {cat.description}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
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
