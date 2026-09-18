"use server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Order, IOrderItem, OrderStatus } from "@/models/Order";
import { Variant } from "@/models/Variant";
import { Product } from "@/models/Product";
import { DeliveryZone } from "@/models/DeliveryZone";
import { Coupon } from "@/models/Coupon";
import { InventoryTransaction } from "@/models/InventoryTransaction";
import { Notification } from "@/models/Notification";
import { initializePaystackPayment } from "@/lib/paystack";
import { safeRevalidatePath } from "@/lib/utils";

export interface CreateOrderInput {
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    region: string;
    city: string;
    area: string;
    street?: string;
    landmark?: string;
  };
  deliveryZoneId: string;
  items: {
    variantId: string;
    quantity: number;
  }[];
  couponCode?: string;
  notes?: string;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Server-Authoritative Order Creation
 * Validates stock, calculates prices server-side, resolves delivery zone fee, and initializes Paystack payment.
 */
export async function createOrderAction(
  input: CreateOrderInput
): Promise<ActionResult<{ orderId: string; orderNumber: string; authorizationUrl: string }>> {
  try {
    await connectDB();
    const session = await getSession();

    if (!input.items || input.items.length === 0) {
      return { success: false, error: "Your cart is empty." };
    }

    if (!input.customer?.email || !input.customer?.phone || !input.customer?.fullName) {
      return { success: false, error: "Please complete all required customer contact fields." };
    }

    // 1. Resolve Delivery Zone & Fee Server-Side
    const zone = await DeliveryZone.findById(input.deliveryZoneId);
    if (!zone || !zone.isActive) {
      return { success: false, error: "Selected delivery zone is invalid or inactive." };
    }
    const deliveryFee = zone.fee;

    // 2. Validate Variants & Stock and Freeze Item Snapshots
    const orderItems: IOrderItem[] = [];
    let subtotal = 0;

    for (const item of input.items) {
      if (item.quantity < 1) {
        return { success: false, error: "Item quantity must be at least 1." };
      }

      const variant = await Variant.findById(item.variantId);
      if (!variant || variant.status !== "ACTIVE") {
        return { success: false, error: "One or more selected clothing variants are no longer available." };
      }

      // Check real-time stock
      if (variant.stock < item.quantity) {
        return {
          success: false,
          error: `Insufficient stock for ${variant.color} (${variant.size}). Only ${variant.stock} remaining.`,
        };
      }

      const product = await Product.findById(variant.productId);
      if (!product || product.status !== "ACTIVE") {
        return { success: false, error: "One or more products in your cart are currently unavailable." };
      }

      const lineTotal = variant.price * item.quantity;
      subtotal += lineTotal;

      orderItems.push({
        productId: product._id,
        productName: product.name,
        variantId: variant._id,
        sku: variant.sku,
        size: variant.size,
        color: variant.color,
        image: variant.image || product.images[0],
        quantity: item.quantity,
        unitPrice: variant.price,
        totalPrice: lineTotal,
      });
    }

    // 3. Process Coupon Discount if provided
    let discount = 0;
    if (input.couponCode) {
      const coupon = await Coupon.findOne({
        code: input.couponCode.toUpperCase().trim(),
        isActive: true,
      });

      if (coupon) {
        const now = new Date();
        const validDates =
          (!coupon.startDate || now >= coupon.startDate) &&
          (!coupon.endDate || now <= coupon.endDate);
        const validLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
        const validMin = subtotal >= coupon.minimumOrder;

        if (validDates && validLimit && validMin) {
          if (coupon.type === "PERCENTAGE") {
            discount = (subtotal * coupon.value) / 100;
            if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
              discount = coupon.maximumDiscount;
            }
          } else {
            discount = coupon.value;
          }
          discount = Math.min(discount, subtotal);
        }
      }
    }

    const total = Math.max(0, subtotal + deliveryFee - discount);
    const orderNumber = `WL-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentReference = `PAY-${orderNumber}-${Date.now()}`;

    // 4. Create Order Record
    const order = await Order.create({
      orderNumber,
      customerId: session?.userId || undefined,
      customer: {
        fullName: input.customer.fullName.trim(),
        email: input.customer.email.toLowerCase().trim(),
        phone: input.customer.phone.trim(),
      },
      shippingAddress: {
        fullName: input.shippingAddress.fullName.trim(),
        phone: input.shippingAddress.phone.trim(),
        region: input.shippingAddress.region.trim(),
        city: input.shippingAddress.city.trim(),
        area: input.shippingAddress.area.trim(),
        street: input.shippingAddress.street?.trim(),
        landmark: input.shippingAddress.landmark?.trim(),
      },
      deliveryZoneId: zone._id,
      deliveryZoneName: zone.name,
      items: orderItems,
      subtotal,
      discount,
      deliveryFee,
      total,
      paymentStatus: "PENDING",
      paymentMethod: "PAYSTACK",
      paymentReference,
      orderStatus: "PENDING",
      notes: input.notes?.trim(),
    });

    // 5. Initialize Paystack Payment
    const paymentInit = await initializePaystackPayment({
      email: order.customer.email,
      amount: total,
      currency: "GHS",
      reference: paymentReference,
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
    });

    return {
      success: true,
      message: "Order created successfully. Redirecting to payment...",
      data: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        authorizationUrl: paymentInit.authorizationUrl,
      },
    };
  } catch (err: any) {
    console.error("Create Order Error:", err);
    return {
      success: false,
      error: err.message || "An unexpected error occurred while placing your order.",
    };
  }
}

/**
 * Customer Order Cancellation
 * Permitted only during PENDING, CONFIRMED, or PROCESSING states.
 * Automatically restores reserved inventory.
 */
export async function cancelOrderAction(
  orderId: string,
  reason?: string
): Promise<ActionResult> {
  try {
    await connectDB();
    const session = await getSession();

    const order = await Order.findById(orderId);
    if (!order) {
      return { success: false, error: "Order not found." };
    }

    // Verify ownership if logged in
    if (session && order.customerId && order.customerId.toString() !== session.userId && session.role !== "ADMIN") {
      return { success: false, error: "Unauthorized." };
    }

    // Enforce business rules: Cannot cancel if already shipped or delivered
    const cancellableStatuses: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING"];
    if (!cancellableStatuses.includes(order.orderStatus)) {
      return {
        success: false,
        error: `Orders with status '${order.orderStatus}' cannot be cancelled as they are already in delivery.`,
      };
    }

    order.orderStatus = "CANCELLED";
    if (reason) {
      order.notes = order.notes ? `${order.notes} | Cancel reason: ${reason}` : `Cancel reason: ${reason}`;
    }
    await order.save();

    // If order was already paid, restore inventory
    if (order.paymentStatus === "PAID") {
      for (const item of order.items) {
        const variant = await Variant.findById(item.variantId);
        if (variant) {
          const previousStock = variant.stock;
          variant.stock += item.quantity;
          await variant.save();

          await InventoryTransaction.create({
            productId: item.productId,
            variantId: item.variantId,
            type: "ORDER_CANCELLED",
            quantityChange: item.quantity,
            previousStock,
            newStock: variant.stock,
            reference: `Cancelled Order #${order.orderNumber}`,
            notes: reason || "Customer order cancellation",
          });
        }
      }
    }

    // Create notifications
    await Notification.create({
      userId: order.customerId,
      target: "CUSTOMER",
      title: "Order Cancelled",
      message: `Your order #${order.orderNumber} has been successfully cancelled.`,
      link: `/account/orders/${order._id}`,
      type: "ORDER_CANCELLED",
    });

    await Notification.create({
      target: "ADMIN",
      title: "Order Cancelled",
      message: `Order #${order.orderNumber} was cancelled by customer.`,
      link: `/admin/orders/${order._id}`,
      type: "ORDER_CANCELLED",
    });

    safeRevalidatePath("/account/orders");
    safeRevalidatePath(`/admin/orders`);

    return {
      success: true,
      message: "Order cancelled successfully.",
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to cancel order.",
    };
  }
}

/**
 * Customer Return Request
 */
export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult> {
  try {
    await connectDB();
    const session = await getSession();

    const order = await Order.findById(orderId);
    if (!order) return { success: false, error: "Order not found." };

    if (session && order.customerId && order.customerId.toString() !== session.userId && session.role !== "ADMIN") {
      return { success: false, error: "Unauthorized." };
    }

    if (order.orderStatus !== "DELIVERED") {
      return { success: false, error: "Returns can only be requested after an order has been delivered." };
    }

    order.orderStatus = "RETURN_REQUESTED";
    order.notes = order.notes ? `${order.notes} | Return reason: ${reason}` : `Return reason: ${reason}`;
    await order.save();

    await Notification.create({
      target: "ADMIN",
      title: "Return Requested",
      message: `Return requested for order #${order.orderNumber}. Reason: ${reason}`,
      link: `/admin/orders/${order._id}`,
      type: "GENERAL",
    });

    safeRevalidatePath(`/account/orders`);
    return {
      success: true,
      message: "Return request submitted. Our support team will review your request.",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit return request." };
  }
}

/**
 * Track an order by orderNumber + phone or email
 */
export async function trackOrderAction(
  orderNumber: string,
  contact: string
): Promise<ActionResult<any>> {
  try {
    await connectDB();

    const cleanNum = orderNumber.trim().toUpperCase().replace(/^#/, "");
    const cleanContact = contact.trim().toLowerCase();

    const order = await Order.findOne({
      orderNumber: cleanNum,
      $or: [{ "customer.email": cleanContact }, { "customer.phone": cleanContact }],
    }).lean();

    if (!order) {
      return {
        success: false,
        error: "No matching order found with the provided details.",
      };
    }

    return {
      success: true,
      data: {
        ...order,
        _id: (order._id as any).toString(),
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to look up order." };
  }
}

/**
 * Fetch authenticated customer's orders
 */
export async function getCustomerOrdersAction(): Promise<ActionResult<any[]>> {
  try {
    await connectDB();
    const session = await getSession();
    if (!session) {
      return { success: false, error: "Authentication required." };
    }

    const orders = await Order.find({ customerId: session.userId })
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: orders.map((o) => ({ ...o, _id: (o._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch orders." };
  }
}

/**
 * Fetch a single order by its ID
 */
export async function getOrderByIdAction(orderId: string): Promise<ActionResult<any>> {
  try {
    await connectDB();
    const session = await getSession();

    const order = await Order.findById(orderId).lean();
    if (!order) {
      return { success: false, error: "Order not found." };
    }

    // Access control: if order has an associated customerId and user is logged in as someone else, deny unless admin
    if (
      session &&
      session.role !== "ADMIN" &&
      order.customerId &&
      order.customerId.toString() !== session.userId
    ) {
      return { success: false, error: "Unauthorized access to order." };
    }

    return {
      success: true,
      data: {
        ...order,
        _id: (order._id as any).toString(),
        customerId: order.customerId ? (order.customerId as any).toString() : undefined,
        deliveryZoneId: order.deliveryZoneId ? (order.deliveryZoneId as any).toString() : undefined,
        items: order.items.map((it: any) => ({
          ...it,
          productId: it.productId ? it.productId.toString() : "",
          variantId: it.variantId ? it.variantId.toString() : "",
        })),
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch order." };
  }
}

