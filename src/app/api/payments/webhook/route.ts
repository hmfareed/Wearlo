import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Variant } from "@/models/Variant";
import { Product } from "@/models/Product";
import { Payment } from "@/models/Payment";
import { InventoryTransaction } from "@/models/InventoryTransaction";
import { Notification } from "@/models/Notification";
import { verifyPaystackWebhookSignature } from "@/lib/paystack";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";

    // 1. Verify webhook HMAC signature
    const isValidSignature = verifyPaystackWebhookSignature(rawBody, signature);

    // If live key is configured and signature doesn't match, reject
    if (!isValidSignature && process.env.NODE_ENV === "production") {
      console.warn("❌ Paystack webhook signature mismatch.");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;
    const data = payload.data;

    console.log(`🔔 Paystack Webhook Event: ${event} (ref: ${data?.reference})`);

    if (event === "charge.success") {
      await connectDB();

      const reference = data.reference;
      const order = await Order.findOne({ paymentReference: reference });

      if (!order) {
        console.warn(`Order not found for reference: ${reference}`);
        return NextResponse.json({ message: "Order not found" }, { status: 200 });
      }

      // Idempotency: Skip if already marked as PAID
      if (order.paymentStatus === "PAID") {
        console.log(`Order #${order.orderNumber} is already marked as PAID.`);
        return NextResponse.json({ message: "Already processed" }, { status: 200 });
      }

      // 2. Validate Amount Matches Order Total
      const expectedAmountKobo = Math.round(order.total * 100);
      if (data.amount < expectedAmountKobo) {
        console.error(
          `Amount mismatch: expected ${expectedAmountKobo} pesewas, got ${data.amount}`
        );
        order.paymentStatus = "FAILED";
        await order.save();
        return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
      }

      // 3. Transition Order Status
      order.paymentStatus = "PAID";
      order.orderStatus = "CONFIRMED";
      await order.save();

      // 4. Atomic Inventory Reduction & Audit Trail
      for (const item of order.items) {
        // Atomic stock decrement
        const updatedVariant = await Variant.findOneAndUpdate(
          { _id: item.variantId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );

        if (!updatedVariant) {
          // If variant didn't have enough stock, deduct anyway and flag
          console.warn(`Variant ${item.variantId} stock went into negative for order ${order.orderNumber}`);
          await Variant.findByIdAndUpdate(item.variantId, {
            $inc: { stock: -item.quantity },
          });
        }

        // Increment product sales count
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { salesCount: item.quantity },
        });

        // Record stock decrement transaction
        await InventoryTransaction.create({
          productId: item.productId,
          variantId: item.variantId,
          type: "ORDER_PLACED",
          quantityChange: -item.quantity,
          previousStock: updatedVariant ? updatedVariant.stock + item.quantity : 0,
          newStock: updatedVariant ? updatedVariant.stock : 0,
          reference: `Order #${order.orderNumber}`,
          notes: `Paid via Paystack (${reference})`,
        });

        // Check if now low stock (threshold <= 5)
        if (updatedVariant && updatedVariant.stock <= 5) {
          await Notification.create({
            target: "ADMIN",
            title: "Low Stock Alert",
            message: `${item.productName} (${item.color}, Size ${item.size}) has only ${updatedVariant.stock} items remaining.`,
            link: "/admin/inventory",
            type: "LOW_STOCK",
          });
        }
      }

      // 5. Create Payment Record
      await Payment.create({
        orderId: order._id,
        reference: data.reference,
        provider: "PAYSTACK",
        amount: data.amount / 100,
        currency: data.currency || "GHS",
        status: "PAID",
        channel: data.channel,
        paidAt: data.paid_at ? new Date(data.paid_at) : new Date(),
        customerEmail: data.customer?.email,
        metadata: data.metadata,
      });

      // 6. In-App Notifications
      await Notification.create({
        userId: order.customerId,
        target: "CUSTOMER",
        title: "Order Confirmed",
        message: `Thank you for your purchase! Your order #${order.orderNumber} is confirmed and is being prepared.`,
        link: `/account/orders/${order._id}`,
        type: "ORDER_CONFIRMED",
      });

      await Notification.create({
        target: "ADMIN",
        title: "New Paid Order",
        message: `Order #${order.orderNumber} was paid via Paystack (${data.currency} ${data.amount / 100}).`,
        link: `/admin/orders/${order._id}`,
        type: "PAYMENT_RECEIVED",
      });
    }

    return NextResponse.json({ status: "success" }, { status: 200 });
  } catch (err: any) {
    console.error("Paystack Webhook Processing Error:", err);
    return NextResponse.json(
      { error: err.message || "Webhook handling error" },
      { status: 500 }
    );
  }
}
