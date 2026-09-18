"use server";

import { connectDB } from "@/lib/db";
import { getSession, requireAdmin } from "@/lib/auth";
import { Review } from "@/models/Review";
import { Order } from "@/models/Order";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Submit a customer product review (Verified buyers)
 */
export async function submitReviewAction(input: {
  productId: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
}): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) {
      return { success: false, error: "You must be signed in to submit a review." };
    }

    await connectDB();

    // Check if user already reviewed this product
    const existing = await Review.findOne({
      productId: input.productId,
      customerId: session.userId,
    });

    if (existing) {
      return { success: false, error: "You have already reviewed this product." };
    }

    // Verify customer purchased this product
    const purchasedOrder = await Order.findOne({
      customerId: session.userId,
      paymentStatus: "PAID",
      "items.productId": input.productId,
    });

    await Review.create({
      productId: input.productId,
      customerId: session.userId,
      customerName: session.name,
      orderId: purchasedOrder?._id,
      rating: Number(input.rating),
      title: input.title.trim(),
      comment: input.comment.trim(),
      images: input.images || [],
      status: "APPROVED", // Auto-approve verified customer reviews
    });

    revalidatePath(`/products`);
    return { success: true, message: "Thank you! Your review has been published." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit review." };
  }
}

/**
 * Fetch approved reviews for a product
 */
export async function getProductReviewsAction(productId: string): Promise<ActionResult<any[]>> {
  try {
    await connectDB();
    const reviews = await Review.find({ productId, status: "APPROVED" })
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: reviews.map((r) => ({ ...r, _id: (r._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load reviews." };
  }
}

/**
 * Admin: Get all reviews for moderation
 */
export async function getAllReviewsAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();
    const reviews = await Review.find()
      .populate("productId", "name slug images")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: reviews.map((r) => ({ ...r, _id: (r._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch reviews." };
  }
}

/**
 * Admin: Moderate review status
 */
export async function moderateReviewAction(
  reviewId: string,
  status: "APPROVED" | "REJECTED"
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();
    await Review.findByIdAndUpdate(reviewId, { status });
    revalidatePath("/admin/reviews");
    return { success: true, message: `Review marked as ${status}.` };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to moderate review." };
  }
}
