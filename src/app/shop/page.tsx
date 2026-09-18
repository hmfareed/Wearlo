import React from "react";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Variant } from "@/models/Variant";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { Shirt, Filter, SlidersHorizontal, Image as ImageIcon } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; size?: string; sort?: string }>;
}) {
  await connectDB();
  const params = await searchParams;

  const categories = await Category.find({ isActive: true }).lean();

  const query: any = { status: "ACTIVE" };

  if (params.category) {
    const matchedCategory = await Category.findOne({ slug: params.category });
    if (matchedCategory) {
      query.category = matchedCategory._id;
    }
  }

  if (params.search) {
    query.$or = [
      { name: { $regex: params.search, $options: "i" } },
      { description: { $regex: params.search, $options: "i" } },
      { tags: { $in: [new RegExp(params.search, "i")] } },
    ];
  }

  let sortQuery: any = { createdAt: -1 };
  if (params.sort === "price-asc") sortQuery = { price: 1 };
  if (params.sort === "price-desc") sortQuery = { price: -1 };

  const products = await Product.find(query)
    .populate("category", "name slug")
    .sort(sortQuery)
    .lean();

  const enrichedProducts = await Promise.all(
    products.map(async (prod) => {
      const variants = await Variant.find({ productId: prod._id, status: "ACTIVE" }).lean();
      const minPrice = variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 150;
      const compareAt = variants.find((v) => v.compareAtPrice)?.compareAtPrice;
      const availableSizes = Array.from(new Set(variants.map((v) => v.size)));
      const availableColors = Array.from(new Set(variants.map((v) => v.color)));

      return {
        ...prod,
        _id: (prod._id as any).toString(),
        minPrice,
        compareAt,
        availableSizes,
        availableColors,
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
          <div className="border-b border-neutral-850 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-500 mb-1">
                Storefront Catalog
              </p>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                {params.search ? `Search results for "${params.search}"` : "All Apparel & Collections"}
              </h1>
              <p className="text-xs text-neutral-400 mt-1">
                Showing {enrichedProducts.length} styles crafted with premium heavyweight cotton.
              </p>
            </div>

            {/* Sort & Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <Link
                href="/shop"
                className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
                  !params.category
                    ? "bg-white text-neutral-950 font-bold"
                    : "bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
                }`}
              >
                All
              </Link>
              {categories.map((c: any) => {
                const isSelected = params.category === c.slug;
                return (
                  <Link
                    key={c.slug}
                    href={`/shop?category=${c.slug}`}
                    className={`px-3 py-1.5 rounded-full font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? "bg-white text-neutral-950 font-bold"
                        : "bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
                    }`}
                  >
                    {c.name}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Catalog Grid */}
          {enrichedProducts.length === 0 ? (
            <div className="py-24 text-center space-y-3">
              <Shirt className="w-12 h-12 text-neutral-700 mx-auto" />
              <h3 className="text-base font-bold text-white">No products found</h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                Try searching for a different term or clearing your category filters.
              </p>
              <Link
                href="/shop"
                className="inline-block mt-2 px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs"
              >
                Reset Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {enrichedProducts.map((product: any) => (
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

                    {product.featured && (
                      <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-amber-500/90 text-neutral-950 text-[10px] font-black uppercase tracking-wider shadow">
                        Featured
                      </span>
                    )}

                    {/* Sizes preview badge */}
                    <div className="absolute bottom-2 left-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="px-2 py-1 rounded-md bg-black/80 backdrop-blur-md text-[10px] text-white flex items-center gap-1">
                        <span>Sizes:</span>
                        <span className="font-bold">
                          {product.availableSizes.join(", ")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 space-y-1">
                    <p className="text-[10px] uppercase font-bold text-neutral-400">
                      {product.category?.name || "Wearlo Apparel"}
                    </p>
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
