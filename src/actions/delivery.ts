"use server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { DeliveryZone, IDeliveryZone } from "@/models/DeliveryZone";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

export async function getDeliveryZonesAction(): Promise<ActionResult<any[]>> {
  try {
    await connectDB();
    const zones = await DeliveryZone.find({ isActive: true }).sort({ fee: 1 }).lean();
    return {
      success: true,
      data: zones.map((z) => ({ ...z, _id: (z._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load delivery zones." };
  }
}

export async function createDeliveryZoneAction(input: {
  name: string;
  fee: number;
  estimatedDays: string;
}): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    if (!input.name || input.fee === undefined) {
      return { success: false, error: "Zone name and fee are required." };
    }

    await DeliveryZone.create({
      name: input.name.trim(),
      fee: Number(input.fee),
      estimatedDays: input.estimatedDays.trim() || "2-3 business days",
      isActive: true,
    });

    revalidatePath("/admin/settings/zones");
    return { success: true, message: "Delivery zone created." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create delivery zone." };
  }
}

export async function updateDeliveryZoneFeeAction(
  zoneId: string,
  fee: number
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    await DeliveryZone.findByIdAndUpdate(zoneId, { fee: Number(fee) });
    revalidatePath("/admin/settings/zones");
    return { success: true, message: "Delivery fee updated." };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update fee." };
  }
}
