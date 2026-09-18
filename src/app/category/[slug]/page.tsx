import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Variant } from "@/models/Variant";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { Shirt, Image as ImageIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connectDB();
  const { slug } = await params;

  let category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category && (slug === "sweatshirts" || slug === "hoodies-and-sweatshirts")) {
    category = await Category.findOne({ slug: "hoodies", isActive: true }).lean();
  }
  if (!category) {
    notFound();
  }

  const products = await Product.find({ category: category._id, status: "ACTIVE" })
    .sort({ createdAt: -1 })
    .lean();

  const enriched = await Promise.all(
    products.map(async (prod) => {
      const variants = await Variant.find({ productId: prod._id, status: "ACTIVE" }).lean();
      const minPrice = variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 150;
      const compareAt = variants.find((v) => v.compareAtPrice)?.compareAtPrice;
      const availableSizes = Array.from(new Set(variants.map((v) => v.size)));

      return {
        ...prod,
        _id: (prod._id as any).toString(),
        minPrice,
        compareAt,
        availableSizes,
      };
    })
  );

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full flex-1">
          {/* Header */}
          <div className="border-b border-neutral-850 pb-6 mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-1">
              Category Collection
            </p>
            <h1 className="text-3xl font-extrabold text-white">{category.name}</h1>
            {category.description && (
              <p className="text-xs text-neutral-400 mt-1 max-w-xl">
                {category.description}
              </p>
            )}
          </div>

          {/* Grid */}
          {enriched.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <Shirt className="w-12 h-12 text-neutral-700 mx-auto" />
              <h3 className="text-base font-bold text-white">No styles in this category yet</h3>
              <p className="text-xs text-neutral-400">
                Check back soon or explore our other drops.
              </p>
              <Link
                href="/shop"
                className="inline-block mt-2 px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs"
              >
                Browse All Apparel
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {enriched.map((product: any) => (
                <Link
                  key={product._id}
                  href={`/products/${product.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-850 bg-neutral-900/60 overflow-hidden hover:border-neutral-700 transition-all"
                >
                  <div className="aspect-[3/4] bg-neutral-950 relative overflow-hidden flex items-center justify-center">
                    {product.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-neutral-700" />
                    )}
                  </div>

                  <div className="p-4 space-y-1">
                    <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="font-mono text-sm font-extrabold text-white">
                        {formatPrice(product.minPrice)}
                      </span>
                      {product.compareAt && (
                        <span className="font-mono text-xs text-neutral-500 line-through">
                          {formatPrice(product.compareAt)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </CartProvider>
  );
}
