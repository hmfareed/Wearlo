"use server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Coupon, ICoupon } from "@/models/Coupon";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Validate coupon code and calculate discount server-side
 */
export async function validateCouponAction(
  code: string,
  subtotal: number
): Promise<ActionResult<{ code: string; discount: number; finalTotal: number }>> {
  try {
    if (!code || !code.trim()) {
      return { success: false, error: "Please enter a promo code." };
    }

    await connectDB();
    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return { success: false, error: "Invalid promo code." };
    }

    const now = new Date();
    if (coupon.startDate && now < coupon.startDate) {
      return { success: false, error: "This promo code is not active yet." };
    }
    if (coupon.endDate && now > coupon.endDate) {
      return { success: false, error: "This promo code has expired." };
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { success: false, error: "This promo code has reached its usage limit." };
    }
    if (subtotal < coupon.minimumOrder) {
      return {
        success: false,
        error: `Minimum order of GH₵ ${coupon.minimumOrder} required to apply this code.`,
      };
    }

    let discount = 0;
    if (coupon.type === "PERCENTAGE") {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
        discount = coupon.maximumDiscount;
      }
    } else {
      discount = coupon.value;
    }

    discount = Math.min(discount, subtotal);
    const finalTotal = Math.max(0, subtotal - discount);

    return {
      success: true,
      message: `Coupon applied: -GH₵ ${discount.toFixed(2)}`,
      data: {
        code: coupon.code,
        discount,
        finalTotal,
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to validate coupon." };
  }
}

/**
 * Admin: Fetch all coupons
 */
export async function getCouponsAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
    return {
      success: true,
      data: coupons.map((c) => ({ ...c, _id: (c._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch coupons." };
  }
}

/**
 * Admin: Create a new coupon
 */
export async function createCouponAction(input: {
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minimumOrder?: number;
  maximumDiscount?: number;
  usageLimit?: number;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    const existing = await Coupon.findOne({ code: input.code.trim().toUpperCase() });
    if (existing) {
      return { success: false, error: "A coupon with this code already exists." };
    }

    await Coupon.create({
      code: input.code.trim().toUpperCase(),
      type: input.type,
      value: Number(input.value),
      minimumOrder: Number(input.minimumOrder || 0),
      maximumDiscount: input.maximumDiscount ? Number(input.maximumDiscount) : undefined,
      usageLimit: input.usageLimit ? Number(input.usageLimit) : undefined,
      isActive: true,
    });

    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon created successfully." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create coupon." };
  }
}
