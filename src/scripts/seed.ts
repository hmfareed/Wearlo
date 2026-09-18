import dns from "dns";
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {}

import path from "path";
import dotenv from "dotenv";

// Load environment variables from .env.local or .env
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import { connectDB } from "../lib/db";
import { User } from "../models/User";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Variant } from "../models/Variant";
import { DeliveryZone } from "../models/DeliveryZone";
import { hashPassword } from "../lib/auth";

async function seed() {
  console.log("🌱 Starting Wearlo database seeder...");
  await connectDB();

  // 1. Seed Admin User
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@wearlo.com";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || "AdminPassword123!";
  const adminName = process.env.INITIAL_ADMIN_NAME || "Wearlo Admin";

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await hashPassword(adminPassword);
    await User.create({
      name: adminName,
      email: adminEmail,
      phone: "+233200000000",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    });
    console.log(`✅ Admin user created: ${adminEmail} (password: ${adminPassword})`);
  } else {
    console.log(`ℹ️ Admin user already exists: ${adminEmail}`);
  }

  // 2. Seed Delivery Zones
  const defaultZones = [
    { name: "Accra Metropolitan", fee: 25, estimatedDays: "1-2 business days" },
    { name: "Tema / Ashaiman", fee: 30, estimatedDays: "1-2 business days" },
    { name: "Kumasi", fee: 40, estimatedDays: "2-3 business days" },
    { name: "Takoradi / Cape Coast", fee: 40, estimatedDays: "2-3 business days" },
    { name: "Tamale / Northern Region", fee: 50, estimatedDays: "3-5 business days" },
    { name: "Other Regional Capitals", fee: 45, estimatedDays: "3-4 business days" },
  ];

  for (const zone of defaultZones) {
    await DeliveryZone.findOneAndUpdate(
      { name: zone.name },
      { $setOnInsert: zone },
      { upsert: true, new: true }
    );
  }
  console.log(`✅ Delivery zones verified / created.`);

  // 3. Seed Categories
  const categoriesData = [
    {
      name: "T-Shirts",
      slug: "t-shirts",
      description: "Heavyweight, oversized, and classic cut graphic & minimal tees.",
      image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Hoodies & Sweatshirts",
      slug: "hoodies",
      description: "Cozy fleece hoodies and sweatshirts engineered for style and comfort.",
      image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Joggers & Sweatpants",
      slug: "joggers",
      description: "Tapered and relaxed-fit joggers for everyday lounging or city strolls.",
      image: "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Trousers & Chinos",
      slug: "trousers",
      description: "Tailored trousers, relaxed chinos, and pleated streetwear cuts.",
      image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Shorts",
      slug: "shorts",
      description: "Everyday sweat shorts, cargo shorts, and lightweight linen shorts.",
      image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80",
    },
    {
      name: "Jackets & Outerwear",
      slug: "jackets",
      description: "Bomber jackets, chore coats, and lightweight windbreakers.",
      image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80",
    },
  ];

  const categoryMap: Record<string, any> = {};
  for (const cat of categoriesData) {
    const record = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true }
    );
    categoryMap[cat.slug] = record;
  }
  console.log(`✅ Categories verified / created.`);

  interface SeedVariant {
    sku: string;
    color: string;
    size: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
  }

  interface SeedProduct {
    name: string;
    slug: string;
    description: string;
    categorySlug: string;
    images: string[];
    tags: string[];
    featured: boolean;
    variants: SeedVariant[];
  }

  // 4. Seed Initial Products & Variants
  const sampleProducts: SeedProduct[] = [
    {
      name: "Heavyweight Boxy T-Shirt",
      slug: "heavyweight-boxy-t-shirt",
      description: "Crafted from 280 GSM combed organic cotton. Features a relaxed boxy cut, ribbed crewneck collar, and dropped shoulders for a modern silhouette.",
      categorySlug: "t-shirts",
      images: [
        "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80",
      ],
      tags: ["oversized", "cotton", "essential", "summer"],
      featured: true,
      variants: [
        { sku: "HBT-BLK-S", color: "Vintage Black", size: "S", price: 150, compareAtPrice: 180, stock: 15 },
        { sku: "HBT-BLK-M", color: "Vintage Black", size: "M", price: 150, compareAtPrice: 180, stock: 25 },
        { sku: "HBT-BLK-L", color: "Vintage Black", size: "L", price: 150, compareAtPrice: 180, stock: 20 },
        { sku: "HBT-BLK-XL", color: "Vintage Black", size: "XL", price: 150, compareAtPrice: 180, stock: 10 },
        { sku: "HBT-WHT-S", color: "Off-White", size: "S", price: 150, compareAtPrice: 180, stock: 12 },
        { sku: "HBT-WHT-M", color: "Off-White", size: "M", price: 150, compareAtPrice: 180, stock: 18 },
        { sku: "HBT-WHT-L", color: "Off-White", size: "L", price: 150, compareAtPrice: 180, stock: 14 },
      ],
    },
    {
      name: "Wearlo Essential Fleece Hoodie",
      slug: "wearlo-essential-fleece-hoodie",
      description: "Our signature 420 GSM french terry hoodie. Double-lined hood, kangaroo pocket, ribbed cuffs and hem. Built to hold its shape wash after wash.",
      categorySlug: "hoodies",
      images: [
        "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=800&auto=format&fit=crop&q=80",
      ],
      tags: ["hoodie", "fleece", "bestseller", "cozy"],
      featured: true,
      variants: [
        { sku: "EFH-CHR-M", color: "Charcoal Grey", size: "M", price: 320, compareAtPrice: 360, stock: 15 },
        { sku: "EFH-CHR-L", color: "Charcoal Grey", size: "L", price: 320, compareAtPrice: 360, stock: 12 },
        { sku: "EFH-CHR-XL", color: "Charcoal Grey", size: "XL", price: 320, compareAtPrice: 360, stock: 8 },
        { sku: "EFH-OLV-M", color: "Olive Green", size: "M", price: 320, compareAtPrice: 360, stock: 10 },
        { sku: "EFH-OLV-L", color: "Olive Green", size: "L", price: 320, compareAtPrice: 360, stock: 10 },
      ],
    },
    {
      name: "Tapered Streetwear Joggers",
      slug: "tapered-streetwear-joggers",
      description: "Designed for all-day versatility. Features an elasticated drawstring waistband, deep zipper pockets, and subtle ankle cuffs.",
      categorySlug: "joggers",
      images: [
        "https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=800&auto=format&fit=crop&q=80",
      ],
      tags: ["joggers", "pants", "casual"],
      featured: false,
      variants: [
        { sku: "TSJ-BLK-S", color: "Jet Black", size: "S", price: 220, stock: 10 },
        { sku: "TSJ-BLK-M", color: "Jet Black", size: "M", price: 220, stock: 15 },
        { sku: "TSJ-BLK-L", color: "Jet Black", size: "L", price: 220, stock: 15 },
        { sku: "TSJ-BLK-XL", color: "Jet Black", size: "XL", price: 220, stock: 6 },
      ],
    },
    {
      name: "Relaxed Pleated Chino Trousers",
      slug: "relaxed-pleated-chino-trousers",
      description: "Elevated casual pants crafted from durable cotton twill. Double front pleats with a relaxed straight leg for a timeless aesthetic.",
      categorySlug: "trousers",
      images: [
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&auto=format&fit=crop&q=80",
      ],
      tags: ["trousers", "pleats", "smart-casual"],
      featured: true,
      variants: [
        { sku: "RPC-KHK-30", color: "Khaki Tan", size: "30", price: 260, stock: 8 },
        { sku: "RPC-KHK-32", color: "Khaki Tan", size: "32", price: 260, stock: 14 },
        { sku: "RPC-KHK-34", color: "Khaki Tan", size: "34", price: 260, stock: 12 },
        { sku: "RPC-KHK-36", color: "Khaki Tan", size: "36", price: 260, stock: 5 },
      ],
    },
  ];

  for (const item of sampleProducts) {
    const categoryDoc = categoryMap[item.categorySlug];
    if (!categoryDoc) continue;

    const productDoc = await Product.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          name: item.name,
          slug: item.slug,
          description: item.description,
          category: categoryDoc._id,
          brand: "Wearlo",
          images: item.images,
          tags: item.tags,
          featured: item.featured,
          status: "ACTIVE",
          salesCount: Math.floor(Math.random() * 50) + 10,
        },
      },
      { upsert: true, new: true }
    );

    for (const v of item.variants) {
      await Variant.findOneAndUpdate(
        { sku: v.sku },
        {
          $set: {
            productId: productDoc._id,
            sku: v.sku,
            size: v.size,
            color: v.color,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            stock: v.stock,
            status: "ACTIVE",
          },
        },
        { upsert: true, new: true }
      );
    }
  }

  console.log(`✅ Sample products and variant matrices seeded successfully.`);
  console.log("✨ Seeding completed!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
