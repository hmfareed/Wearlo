import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Variant } from "@/models/Variant";
import { Product } from "@/models/Product";
import { Payment } from "@/models/Payment";
import { InventoryTransaction } from "@/models/InventoryTransaction";
import { Notification } from "@/models/Notification";
import { verifyPaystackPayment } from "@/lib/paystack";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference");
    const isMock = searchParams.get("mock") === "true";

    if (!reference) {
      return NextResponse.json({ success: false, error: "Missing reference" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findOne({ paymentReference: reference });

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    // If already marked PAID (e.g. webhook was faster), return success immediately
    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ success: true, orderId: order._id.toString() });
    }

    // Verify directly with Paystack API or mock simulation
    let isPaymentValid = false;
    let paidAmount = order.total;
    let channel = "card";

    if (isMock) {
      isPaymentValid = true;
    } else {
      const verifyRes = await verifyPaystackPayment(reference);
      isPaymentValid = verifyRes.success;
      paidAmount = verifyRes.amount;
      channel = verifyRes.channel || "card";
    }

    if (!isPaymentValid) {
      order.paymentStatus = "FAILED";
      await order.save();
      return NextResponse.json({ success: false, error: "Transaction verification failed" }, { status: 400 });
    }

    // Mark PAID & CONFIRMED
    order.paymentStatus = "PAID";
    order.orderStatus = "CONFIRMED";
    await order.save();

    // Deduct stock if not already deducted
    for (const item of order.items) {
      const updatedVariant = await Variant.findOneAndUpdate(
        { _id: item.variantId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      await Product.findByIdAndUpdate(item.productId, {
        $inc: { salesCount: item.quantity },
      });

      await InventoryTransaction.create({
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_PLACED",
        quantityChange: -item.quantity,
        previousStock: updatedVariant ? updatedVariant.stock + item.quantity : 0,
        newStock: updatedVariant ? updatedVariant.stock : 0,
        reference: `Order #${order.orderNumber}`,
      });
    }

    await Payment.create({
      orderId: order._id,
      reference,
      provider: "PAYSTACK",
      amount: paidAmount,
      currency: "GHS",
      status: "PAID",
      channel,
      paidAt: new Date(),
    });

    await Notification.create({
      userId: order.customerId,
      target: "CUSTOMER",
      title: "Order Confirmed",
      message: `Your order #${order.orderNumber} is confirmed and is being prepared.`,
      link: `/account/orders/${order._id}`,
      type: "ORDER_CONFIRMED",
    });

    return NextResponse.json({ success: true, orderId: order._id.toString() });
  } catch (err: any) {
    console.error("Verification API Error:", err);
    return NextResponse.json({ success: false, error: err.message || "Internal server error" }, { status: 500 });
  }
}
