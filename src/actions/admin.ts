"use server";

import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Variant } from "@/models/Variant";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { InventoryTransaction } from "@/models/InventoryTransaction";
import { Notification } from "@/models/Notification";
import { revalidatePath } from "next/cache";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Fetch high-level admin dashboard metrics
 */
export async function getDashboardStatsAction(): Promise<
  ActionResult<{
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    recentOrders: any[];
    lowStockVariants: any[];
  }>
> {
  try {
    await requireAdmin();
    await connectDB();

    const [totalProducts, totalCustomers, orders, variants] = await Promise.all([
      Product.countDocuments({ status: { $ne: "ARCHIVED" } }),
      User.countDocuments({ role: "CUSTOMER" }),
      Order.find().sort({ createdAt: -1 }).limit(10).lean(),
      Variant.find({ stock: { $lte: 5 }, status: "ACTIVE" })
        .populate("productId", "name slug images")
        .limit(10)
        .lean(),
    ]);

    // Calculate total revenue from paid orders
    const paidOrders = await Order.find({ paymentStatus: "PAID" }).select("total").lean();
    const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrdersCount = await Order.countDocuments();

    return {
      success: true,
      data: {
        totalRevenue,
        totalOrders: totalOrdersCount,
        totalProducts,
        totalCustomers,
        recentOrders: orders.map((o) => ({
          ...o,
          _id: (o._id as any).toString(),
        })),
        lowStockVariants: variants.map((v) => ({
          ...v,
          _id: (v._id as any).toString(),
        })),
      },
    };
  } catch (err: any) {
    console.error("Dashboard Stats Error:", err);
    return {
      success: false,
      error: err.message || "Failed to load dashboard statistics.",
    };
  }
}

/**
 * Fetch all categories with product counts
 */
export async function getCategoriesAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();

    const categories = await Category.find().sort({ name: 1 }).lean();

    // Attach product count to each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (cat) => {
        const productCount = await Product.countDocuments({
          category: cat._id,
          status: { $ne: "ARCHIVED" },
        });
        return {
          ...cat,
          _id: (cat._id as any).toString(),
          productCount,
        };
      })
    );

    return {
      success: true,
      data: categoriesWithCount,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to fetch categories.",
    };
  }
}

/**
 * Create a new category
 */
export async function createCategoryAction(input: {
  name: string;
  slug: string;
  description?: string;
  image?: string;
}): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    if (!input.name || !input.slug) {
      return { success: false, error: "Name and Slug are required." };
    }

    const existing = await Category.findOne({ slug: input.slug.toLowerCase().trim() });
    if (existing) {
      return { success: false, error: "A category with this slug already exists." };
    }

    const category = await Category.create({
      name: input.name.trim(),
      slug: input.slug.toLowerCase().trim(),
      description: input.description?.trim(),
      image: input.image?.trim() || undefined,
      isActive: true,
    });

    revalidatePath("/admin/categories");
    return {
      success: true,
      message: "Category created successfully.",
      data: {
        ...category.toObject(),
        _id: category._id.toString(),
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to create category.",
    };
  }
}

/**
 * Fetch all products with category and variant details
 */
export async function getProductsAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();

    const products = await Product.find({ status: { $ne: "ARCHIVED" } })
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    const productsWithVariants = await Promise.all(
      products.map(async (prod) => {
        const variants = await Variant.find({ productId: prod._id }).lean();
        const totalStock = variants.reduce((sum, v) => sum + (v.stock || 0), 0);
        return {
          ...prod,
          _id: (prod._id as any).toString(),
          variants: variants.map((v) => ({ ...v, _id: (v._id as any).toString() })),
          totalStock,
        };
      })
    );

    return {
      success: true,
      data: productsWithVariants,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to fetch products.",
    };
  }
}

/**
 * Create a new product with multiple variants
 */
export async function createProductAction(input: {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  brand?: string;
  images: string[];
  tags: string[];
  featured?: boolean;
  variants: {
    sku: string;
    size: string;
    color: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
  }[];
}): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    if (!input.name || !input.slug || !input.categoryId) {
      return { success: false, error: "Missing required product fields." };
    }

    if (!input.variants || input.variants.length === 0) {
      return { success: false, error: "At least one product variant is required." };
    }

    const existingSlug = await Product.findOne({ slug: input.slug.toLowerCase().trim() });
    if (existingSlug) {
      return { success: false, error: "A product with this slug already exists." };
    }

    const newProduct = await Product.create({
      name: input.name.trim(),
      slug: input.slug.toLowerCase().trim(),
      description: input.description,
      category: input.categoryId,
      brand: input.brand?.trim() || "Wearlo",
      images: input.images.length > 0 ? input.images : ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800"],
      tags: input.tags,
      featured: input.featured || false,
      status: "ACTIVE",
    });

    // Create Variants
    const createdVariants = [];
    for (const v of input.variants) {
      const variantDoc = await Variant.create({
        productId: newProduct._id,
        sku: v.sku.toUpperCase().trim(),
        size: v.size.trim(),
        color: v.color.trim(),
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
        stock: Number(v.stock),
        status: "ACTIVE",
      });

      // Log initial inventory transaction
      await InventoryTransaction.create({
        productId: newProduct._id,
        variantId: variantDoc._id,
        type: "STOCK_ADDED",
        quantityChange: Number(v.stock),
        previousStock: 0,
        newStock: Number(v.stock),
        reference: "Initial Product Creation",
      });

      createdVariants.push(variantDoc);
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");

    return {
      success: true,
      message: "Product and variants created successfully.",
      data: {
        ...newProduct.toObject(),
        _id: newProduct._id.toString(),
      },
    };
  } catch (err: any) {
    console.error("Create Product Error:", err);
    return {
      success: false,
      error: err.message || "Failed to create product.",
    };
  }
}

/**
 * Fetch all inventory items (variants)
 */
export async function getInventoryOverviewAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();

    const variants = await Variant.find()
      .populate("productId", "name slug images category brand")
      .sort({ stock: 1 })
      .lean();

    return {
      success: true,
      data: variants.map((v) => ({
        ...v,
        _id: (v._id as any).toString(),
      })),
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to load inventory.",
    };
  }
}

/**
 * Update stock for a specific variant with audit trail logging
 */
export async function updateVariantStockAction(
  variantId: string,
  newStock: number,
  notes?: string
): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    if (newStock < 0) {
      return { success: false, error: "Stock cannot be negative." };
    }

    const variant = await Variant.findById(variantId);
    if (!variant) {
      return { success: false, error: "Variant not found." };
    }

    const previousStock = variant.stock;
    const diff = newStock - previousStock;

    variant.stock = newStock;
    await variant.save();

    // Log transaction
    await InventoryTransaction.create({
      productId: variant.productId,
      variantId: variant._id,
      type: diff >= 0 ? "STOCK_ADDED" : "STOCK_REMOVED",
      quantityChange: diff,
      previousStock,
      newStock,
      notes: notes || "Manual admin adjustment",
      reference: "Admin Panel",
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/admin");

    return {
      success: true,
      message: `Stock updated to ${newStock}.`,
      data: { variantId, newStock },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to update stock.",
    };
  }
}

/**
 * Admin: Get Orders list with optional status filter
 */
export async function getOrdersAction(status?: string): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();

    const query: any = {};
    if (status && status !== "ALL") {
      query.orderStatus = status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    return {
      success: true,
      data: orders.map((o) => ({ ...o, _id: (o._id as any).toString() })),
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch orders." };
  }
}

/**
 * Admin: Get single Order details
 */
export async function getOrderDetailsAction(orderId: string): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    const order = await Order.findById(orderId).lean();
    if (!order) return { success: false, error: "Order not found." };

    return {
      success: true,
      data: { ...order, _id: (order._id as any).toString() },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load order details." };
  }
}

/**
 * Admin: Update Order Status (Fulfillment lifecycle)
 */
export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string,
  trackingNumber?: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    const order = await Order.findById(orderId);
    if (!order) return { success: false, error: "Order not found." };

    order.orderStatus = newStatus as any;
    if (trackingNumber) {
      order.trackingNumber = trackingNumber.trim();
    }
    await order.save();

    // Create notification for customer
    await Notification.create({
      userId: order.customerId,
      target: "CUSTOMER",
      title: `Order Update: ${newStatus}`,
      message: `Your order #${order.orderNumber} status has changed to ${newStatus}.`,
      link: `/account/orders/${order._id}`,
      type: newStatus === "SHIPPED" ? "ORDER_SHIPPED" : newStatus === "DELIVERED" ? "ORDER_DELIVERED" : "GENERAL",
    });

    revalidatePath(`/admin/orders`);
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true, message: `Order #${order.orderNumber} updated to ${newStatus}.` };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update order status." };
  }
}

/**
 * Admin: Get Customers list with lifetime spend and order counts
 */
export async function getCustomersAction(): Promise<ActionResult<any[]>> {
  try {
    await requireAdmin();
    await connectDB();

    const customers = await User.find({ role: "CUSTOMER" })
      .select("-passwordHash -resetPasswordToken -resetPasswordExpire")
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await Promise.all(
      customers.map(async (c) => {
        const orders = await Order.find({ customerId: c._id, paymentStatus: "PAID" }).select("total").lean();
        const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        return {
          ...c,
          _id: (c._id as any).toString(),
          orderCount: orders.length,
          totalSpent,
        };
      })
    );

    return { success: true, data: enriched };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load customers." };
  }
}

