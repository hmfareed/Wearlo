import React from "react";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Variant } from "@/models/Variant";
import { Review } from "@/models/Review";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connectDB();
  const { slug } = await params;

  const product = await Product.findOne({ slug, status: "ACTIVE" })
    .populate("category", "name slug")
    .lean();

  if (!product) {
    notFound();
  }

  const [variants, reviews] = await Promise.all([
    Variant.find({ productId: product._id, status: "ACTIVE" }).lean(),
    Review.find({ productId: product._id, status: "APPROVED" })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const serializedProduct = {
    _id: (product._id as any).toString(),
    name: product.name,
    slug: product.slug,
    description: product.description,
    brand: product.brand || "Wearlo",
    categoryName: (product.category as any)?.name || "Apparel",
    images: product.images,
    variants: variants.map((v) => ({
      _id: (v._id as any).toString(),
      sku: v.sku,
      size: v.size,
      color: v.color,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stock: v.stock,
      image: v.image,
    })),
    reviews: reviews.map((r) => ({
      _id: (r._id as any).toString(),
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      customerName: r.customerName,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full flex-1">
          <ProductDetailClient product={serializedProduct} />
        </main>
      </div>
    </CartProvider>
  );
}
