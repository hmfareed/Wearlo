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

/**
 * Fetch a single product by ID with its populated category and all variants
 */
export async function getProductByIdAction(productId: string): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    const product = await Product.findById(productId).populate("category", "name slug").lean();
    if (!product) {
      return { success: false, error: "Product not found." };
    }

    const variants = await Variant.find({ productId: product._id }).lean();

    return {
      success: true,
      data: {
        ...product,
        _id: (product._id as any).toString(),
        category: product.category
          ? {
              ...product.category,
              _id: ((product.category as any)._id || product.category).toString(),
            }
          : null,
        variants: variants.map((v) => ({
          ...v,
          _id: (v._id as any).toString(),
          productId: (v.productId as any).toString(),
        })),
      },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to load product." };
  }
}

export interface UpdateProductInput {
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  brand?: string;
  images: string[];
  tags: string[];
  featured?: boolean;
  status?: "DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "ARCHIVED";
  variants: {
    _id?: string;
    sku: string;
    size: string;
    color: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    status?: "ACTIVE" | "INACTIVE";
  }[];
}

/**
 * Update an existing product and reconcile its variants
 */
export async function updateProductAction(
  productId: string,
  input: UpdateProductInput
): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    if (!input.name || !input.slug || !input.categoryId) {
      return { success: false, error: "Name, slug, and category are required." };
    }

    if (!input.variants || input.variants.length === 0) {
      return { success: false, error: "At least one product variant is required." };
    }

    const product = await Product.findById(productId);
    if (!product) {
      return { success: false, error: "Product not found." };
    }

    // Slug collision check
    const existingSlug = await Product.findOne({
      slug: input.slug.toLowerCase().trim(),
      _id: { $ne: productId },
    });
    if (existingSlug) {
      return { success: false, error: "Another product with this slug already exists." };
    }

    // Update product core fields
    product.name = input.name.trim();
    product.slug = input.slug.toLowerCase().trim();
    product.description = input.description;
    product.category = input.categoryId as any;
    product.brand = input.brand?.trim() || "Wearlo";
    product.images =
      input.images.length > 0
        ? input.images
        : ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800"];
    product.tags = input.tags;
    product.featured = input.featured ?? false;
    if (input.status) {
      product.status = input.status;
    }
    await product.save();

    // Reconcile variants
    const submittedVariantIds = input.variants
      .filter((v) => v._id)
      .map((v) => v._id as string);

    // Deactivate or soft-archive existing variants that are removed from the form
    await Variant.updateMany(
      {
        productId: product._id,
        _id: { $nin: submittedVariantIds },
      },
      { status: "INACTIVE" }
    );

    for (const v of input.variants) {
      if (v._id) {
        // Existing variant: check for stock modifications to log audit trail
        const existingVar = await Variant.findById(v._id);
        if (existingVar) {
          const diff = Number(v.stock) - existingVar.stock;
          existingVar.sku = v.sku.toUpperCase().trim();
          existingVar.size = v.size.trim();
          existingVar.color = v.color.trim();
          existingVar.price = Number(v.price);
          existingVar.compareAtPrice = v.compareAtPrice ? Number(v.compareAtPrice) : undefined;
          existingVar.stock = Number(v.stock);
          if (v.status) existingVar.status = v.status;
          await existingVar.save();

          if (diff !== 0) {
            await InventoryTransaction.create({
              productId: product._id,
              variantId: existingVar._id,
              type: diff > 0 ? "STOCK_ADDED" : "STOCK_REMOVED",
              quantityChange: diff,
              previousStock: existingVar.stock - diff,
              newStock: Number(v.stock),
              reference: "Product Edit Adjustment",
            });
          }
        }
      } else {
        // Newly added variant row
        const newVar = await Variant.create({
          productId: product._id,
          sku: v.sku.toUpperCase().trim(),
          size: v.size.trim(),
          color: v.color.trim(),
          price: Number(v.price),
          compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
          stock: Number(v.stock),
          status: "ACTIVE",
        });

        await InventoryTransaction.create({
          productId: product._id,
          variantId: newVar._id,
          type: "STOCK_ADDED",
          quantityChange: Number(v.stock),
          previousStock: 0,
          newStock: Number(v.stock),
          reference: "Added via Product Edit",
        });
      }
    }

    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath(`/products/${product.slug}`);

    return {
      success: true,
      message: "Product updated successfully.",
      data: {
        ...product.toObject(),
        _id: product._id.toString(),
      },
    };
  } catch (err: any) {
    console.error("Update Product Error:", err);
    return { success: false, error: err.message || "Failed to update product." };
  }
}

/**
 * Deep-clone an existing product and all its variants with unique SKUs and slug
 */
export async function duplicateProductAction(productId: string): Promise<ActionResult<any>> {
  try {
    await requireAdmin();
    await connectDB();

    const original = await Product.findById(productId).lean();
    if (!original) {
      return { success: false, error: "Original product not found." };
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newName = `${original.name} (Copy)`;
    let newSlug = `${original.slug}-copy-${randomSuffix}`;

    let exists = await Product.findOne({ slug: newSlug });
    while (exists) {
      newSlug = `${original.slug}-copy-${Date.now().toString().slice(-6)}`;
      exists = await Product.findOne({ slug: newSlug });
    }

    const clonedProduct = await Product.create({
      name: newName,
      slug: newSlug,
      description: original.description,
      category: original.category,
      brand: original.brand || "Wearlo",
      images: original.images || [],
      tags: original.tags || [],
      featured: false,
      status: "DRAFT", // Cloned items start as DRAFT
      salesCount: 0,
      viewCount: 0,
    });

    const originalVariants = await Variant.find({ productId: original._id }).lean();
    for (const v of originalVariants) {
      const newSku = `${v.sku}-CP${randomSuffix}`.toUpperCase();
      const newVar = await Variant.create({
        productId: clonedProduct._id,
        sku: newSku,
        size: v.size,
        color: v.color,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        stock: v.stock,
        status: "ACTIVE",
      });

      await InventoryTransaction.create({
        productId: clonedProduct._id,
        variantId: newVar._id,
        type: "STOCK_ADDED",
        quantityChange: v.stock,
        previousStock: 0,
        newStock: v.stock,
        reference: `Cloned from ${original.name} (#${v.sku})`,
      });
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");

    return {
      success: true,
      message: `Product duplicated successfully as "${newName}".`,
      data: {
        ...clonedProduct.toObject(),
        _id: clonedProduct._id.toString(),
      },
    };
  } catch (err: any) {
    console.error("Duplicate Product Error:", err);
    return { success: false, error: err.message || "Failed to duplicate product." };
  }
}

/**
 * Delete or archive a product and update associated variants
 */
export async function deleteProductAction(
  productId: string,
  permanent: boolean = false
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return { success: false, error: "Product not found." };
    }

    if (permanent) {
      await Variant.deleteMany({ productId });
      await Product.findByIdAndDelete(productId);
    } else {
      product.status = "ARCHIVED";
      await product.save();
      await Variant.updateMany({ productId }, { status: "INACTIVE" });
    }

    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/shop");

    return {
      success: true,
      message: permanent ? "Product permanently removed." : "Product archived successfully.",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to delete product." };
  }
}

/**
 * Quick toggle for product active/draft/archived status
 */
export async function toggleProductStatusAction(
  productId: string,
  newStatus: "ACTIVE" | "DRAFT" | "ARCHIVED"
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return { success: false, error: "Product not found." };
    }

    product.status = newStatus;
    await product.save();

    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    revalidatePath("/shop");
    revalidatePath(`/products/${product.slug}`);

    return {
      success: true,
      message: `Product status updated to ${newStatus}.`,
      data: { status: newStatus },
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update product status." };
  }
}


