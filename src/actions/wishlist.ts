"use server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";
import { Variant } from "@/models/Variant";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Toggle product in customer's wishlist
 */
export async function toggleWishlistAction(productId: string): Promise<ActionResult<{ isSaved: boolean }>> {
  try {
    const session = await getSession();
    if (!session) {
      return { success: false, error: "Please sign in to save items to your wishlist." };
    }

    await connectDB();

    let wishlist = await Wishlist.findOne({ customerId: session.userId });
    if (!wishlist) {
      wishlist = await Wishlist.create({ customerId: session.userId, products: [] });
    }

    const prodIdStr = productId.toString();
    const existingIndex = wishlist.products.findIndex((p: any) => p.toString() === prodIdStr);

    let isSaved = false;
    if (existingIndex > -1) {
      wishlist.products.splice(existingIndex, 1);
      isSaved = false;
    } else {
      wishlist.products.push(productId as any);
      isSaved = true;
    }

    await wishlist.save();
    revalidatePath("/account/wishlist");

    return {
      success: true,
      message: isSaved ? "Product saved to wishlist." : "Product removed from wishlist.",
      data: { isSaved },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update wishlist." };
  }
}

/**
 * Get customer's saved products
 */
export async function getWishlistAction(): Promise<ActionResult<any[]>> {
  try {
    const session = await getSession();
    if (!session) return { success: true, data: [] };

    await connectDB();
    const wishlist = await Wishlist.findOne({ customerId: session.userId }).lean();
    if (!wishlist || !wishlist.products.length) {
      return { success: true, data: [] };
    }

    const products = await Product.find({
      _id: { $in: wishlist.products },
      status: "ACTIVE",
    }).lean();

    const populated = await Promise.all(
      products.map(async (prod) => {
        const variants = await Variant.find({ productId: prod._id, status: "ACTIVE" }).lean();
        const minPrice = variants.length > 0 ? Math.min(...variants.map((v) => v.price)) : 0;
        return {
          ...prod,
          _id: (prod._id as any).toString(),
          minPrice,
        };
      })
    );

    return { success: true, data: populated };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load wishlist." };
  }
}
