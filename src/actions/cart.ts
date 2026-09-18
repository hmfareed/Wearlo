"use server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Cart } from "@/models/Cart";
import { Variant } from "@/models/Variant";
import { Product } from "@/models/Product";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Fetch server-synced cart for logged-in user
 */
export async function getCartAction(): Promise<ActionResult<any>> {
  try {
    const session = await getSession();
    if (!session) {
      return { success: true, data: { items: [] } };
    }

    await connectDB();
    const cart = await Cart.findOne({ userId: session.userId }).lean();
    if (!cart) {
      return { success: true, data: { items: [] } };
    }

    // Populate item details with real-time price & stock
    const populatedItems = await Promise.all(
      cart.items.map(async (item: any) => {
        const variant = await Variant.findById(item.variantId).lean();
        const product = await Product.findById(item.productId).lean();

        if (!variant || !product) return null;

        return {
          productId: product._id.toString(),
          productName: product.name,
          variantId: variant._id.toString(),
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          price: variant.price,
          stock: variant.stock,
          image: variant.image || product.images?.[0],
          quantity: Math.min(item.quantity, variant.stock),
        };
      })
    );

    return {
      success: true,
      data: {
        items: populatedItems.filter(Boolean),
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load cart." };
  }
}

/**
 * Merge guest localStorage cart with server database on login
 */
export async function syncCartAction(
  guestItems: { variantId: string; productId: string; quantity: number }[]
): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) return { success: false, error: "Not logged in" };

    await connectDB();
    let cart = await Cart.findOne({ userId: session.userId });

    if (!cart) {
      cart = new Cart({ userId: session.userId, items: [] });
    }

    for (const gItem of guestItems) {
      const existingIdx = cart.items.findIndex(
        (i: any) => i.variantId.toString() === gItem.variantId
      );

      if (existingIdx > -1) {
        cart.items[existingIdx].quantity += gItem.quantity;
      } else {
        cart.items.push({
          productId: gItem.productId as any,
          variantId: gItem.variantId as any,
          quantity: gItem.quantity,
        });
      }
    }

    await cart.save();
    return { success: true, message: "Cart synchronized." };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
