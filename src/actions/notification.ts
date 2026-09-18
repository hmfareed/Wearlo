"use server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Notification } from "@/models/Notification";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Fetch customer notifications
 */
export async function getCustomerNotificationsAction(): Promise<ActionResult<any[]>> {
  try {
    const session = await getSession();
    if (!session) return { success: true, data: [] };

    await connectDB();
    const notifications = await Notification.find({
      userId: session.userId,
      target: "CUSTOMER",
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return {
      success: true,
      data: notifications.map((n) => ({ ...n, _id: (n._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load notifications." };
  }
}

/**
 * Fetch admin notifications
 */
export async function getAdminNotificationsAction(): Promise<ActionResult<any[]>> {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") return { success: true, data: [] };

    await connectDB();
    const notifications = await Notification.find({ target: "ADMIN" })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return {
      success: true,
      data: notifications.map((n) => ({ ...n, _id: (n._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load admin alerts." };
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationAsReadAction(notificationId: string): Promise<ActionResult> {
  try {
    await connectDB();
    await Notification.findByIdAndUpdate(notificationId, { read: true });
    revalidatePath("/account/notifications");
    revalidatePath("/admin/notifications");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Mark all admin notifications as read
 */
export async function markAllAdminNotificationsReadAction(): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") return { success: false, error: "Unauthorized" };

    await connectDB();
    await Notification.updateMany({ target: "ADMIN", read: false }, { read: true });
    revalidatePath("/admin/notifications");
    revalidatePath("/admin");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

