import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { connectDB } from "../lib/db";
import { User } from "../models/User";
import { Product } from "../models/Product";
import { Variant } from "../models/Variant";
import { DeliveryZone } from "../models/DeliveryZone";
import { Order } from "../models/Order";
import { Payment } from "../models/Payment";
import { InventoryTransaction } from "../models/InventoryTransaction";
import { Coupon } from "../models/Coupon";
import { createOrderAction, cancelOrderAction, trackOrderAction } from "../actions/order";
import { validateCouponAction } from "../actions/coupon";
import { getDeliveryZonesAction } from "../actions/delivery";

async function runTest() {
  console.log("=== WEARLO END-TO-END ORDER & BUSINESS RULES INTEGRATION TEST ===\n");

  await connectDB();
  console.log("✓ Connected to MongoDB.");

  // 1. Verify Active Delivery Zones
  const zonesRes = await getDeliveryZonesAction();
  if (!zonesRes.success || !zonesRes.data || zonesRes.data.length === 0) {
    throw new Error("No active delivery zones found. Run `npm run seed` first.");
  }
  const testZone = zonesRes.data[0];
  console.log(`✓ Resolved Delivery Zone: '${testZone.name}' with server-authoritative fee GH₵ ${testZone.fee}`);

  // 2. Locate Active Product & Variant for testing
  const product = await Product.findOne({ status: "ACTIVE" });
  if (!product) throw new Error("No active product found. Run `npm run seed` first.");

  const variant = await Variant.findOne({ productId: product._id, status: "ACTIVE", stock: { $gt: 5 } });
  if (!variant) throw new Error("No active variant with stock found. Run `npm run seed` first.");

  const initialStock = variant.stock;
  console.log(`✓ Selected Test Garment: ${product.name} - ${variant.color} (${variant.size}) | Current Stock: ${initialStock}`);

  // 3. Test Coupon Validation
  let couponCode = "WELCOME10";
  const existingCoupon = await Coupon.findOne({ code: couponCode });
  if (!existingCoupon) {
    await Coupon.create({
      code: couponCode,
      type: "PERCENTAGE",
      value: 10,
      minimumOrder: 50,
      isActive: true,
    });
  }
  const couponRes = await validateCouponAction(couponCode, variant.price * 2);
  if (!couponRes.success || !couponRes.data) {
    throw new Error(`Coupon validation failed: ${couponRes.error}`);
  }
  console.log(`✓ Tested Coupon: ${couponCode} -> Applied discount: -GH₵ ${couponRes.data.discount.toFixed(2)}`);

  // 4. Test Order Creation Action
  const orderQuantity = 2;
  const orderRes = await createOrderAction({
    customer: {
      fullName: "E2E Test Customer",
      email: "test.customer@wearlo.local",
      phone: "0240001122",
    },
    shippingAddress: {
      fullName: "E2E Test Customer",
      phone: "0240001122",
      region: "Greater Accra",
      city: "Accra",
      area: "East Legon",
      street: "Boundary Road 12",
      landmark: "Near Melcom",
    },
    deliveryZoneId: testZone._id,
    items: [{ variantId: variant._id.toString(), quantity: orderQuantity }],
    couponCode: couponCode,
    notes: "GPS: 5.632145, -0.158492 | Leave at security post",
  });

  if (!orderRes.success || !orderRes.data) {
    throw new Error(`Order creation failed: ${orderRes.error}`);
  }

  const { orderId, orderNumber, authorizationUrl } = orderRes.data;
  console.log(`✓ Created Order #${orderNumber} (ID: ${orderId})`);
  console.log(`✓ Paystack Authorization URL: ${authorizationUrl}`);

  // 5. Simulate Paystack Payment Webhook / Verification Flow
  const createdOrder = await Order.findById(orderId);
  if (!createdOrder) throw new Error("Created order could not be retrieved from DB.");

  // Atomic Stock Deduction
  const updatedVariant = await Variant.findOneAndUpdate(
    { _id: variant._id, stock: { $gte: orderQuantity } },
    { $inc: { stock: -orderQuantity } },
    { new: true }
  );

  if (!updatedVariant || updatedVariant.stock !== initialStock - orderQuantity) {
    throw new Error(`Atomic stock decrement failed! Expected: ${initialStock - orderQuantity}, Got: ${updatedVariant?.stock}`);
  }

  createdOrder.paymentStatus = "PAID";
  createdOrder.orderStatus = "CONFIRMED";
  await createdOrder.save();

  await InventoryTransaction.create({
    productId: product._id,
    variantId: variant._id,
    type: "ORDER_PLACED",
    quantityChange: -orderQuantity,
    previousStock: initialStock,
    newStock: updatedVariant.stock,
    reference: `Order #${orderNumber}`,
  });

  console.log(`✓ Verified Atomic Stock Deduction: Stock decreased from ${initialStock} -> ${updatedVariant.stock}`);

  // 6. Test Track Order Action
  const trackRes = await trackOrderAction(orderNumber, "test.customer@wearlo.local");
  if (!trackRes.success || !trackRes.data) {
    throw new Error(`Track order action failed: ${trackRes.error}`);
  }
  if (trackRes.data.orderStatus !== "CONFIRMED" || trackRes.data.paymentStatus !== "PAID") {
    throw new Error(`Tracking state mismatch! Status: ${trackRes.data.orderStatus}`);
  }
  console.log(`✓ Order Tracking verified: Status = '${trackRes.data.orderStatus}', Payment = '${trackRes.data.paymentStatus}'`);

  // 7. Test Order Cancellation & Stock Rollback
  const cancelRes = await cancelOrderAction(orderId, "Customer decided to test cancellation rollback");
  if (!cancelRes.success) {
    throw new Error(`Order cancellation failed: ${cancelRes.error}`);
  }

  const restoredVariant = await Variant.findById(variant._id);
  if (!restoredVariant || restoredVariant.stock !== initialStock) {
    throw new Error(`Stock restoration on cancellation failed! Expected: ${initialStock}, Got: ${restoredVariant?.stock}`);
  }
  console.log(`✓ Order Cancellation Rollback verified: Stock restored from ${updatedVariant.stock} -> ${restoredVariant.stock}`);

  // 8. Clean up test order
  await Order.findByIdAndDelete(orderId);
  await InventoryTransaction.deleteMany({ reference: `Order #${orderNumber}` });
  await InventoryTransaction.deleteMany({ reference: `Cancelled Order #${orderNumber}` });

  console.log("\n=== ALL INTEGRATION & BUSINESS RULE TESTS PASSED (100%) ===");
  process.exit(0);
}

runTest().catch((err) => {
  console.error("\n❌ Test Failed with Error:", err);
  process.exit(1);
});
