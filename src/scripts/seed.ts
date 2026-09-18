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
      image: "/images/categories/zero/t-shirts.jpg",
    },
    {
      name: "Shirts",
      slug: "shirts",
      description: "Smart-casual collared shirts, button-downs, and overshirts.",
      image: "/images/categories/zero/shirts.jpg",
    },
    {
      name: "Hoodies & Sweatshirts",
      slug: "hoodies",
      description: "Cozy fleece hoodies and sweatshirts engineered for style and comfort.",
      image: "/images/categories/zero/hoodies-and-sweatshirts.jpg",
    },
    {
      name: "Trousers",
      slug: "trousers",
      description: "Tailored trousers, relaxed chinos, and pleated streetwear cuts.",
      image: "/images/categories/zero/trousers.jpg",
    },
    {
      name: "Jeans",
      slug: "jeans",
      description: "Premium washed, relaxed-fit, and straight leg selvedge denim jeans.",
      image: "/images/categories/zero/jeans.jpg",
    },
    {
      name: "Joggers",
      slug: "joggers",
      description: "Tapered and relaxed-fit joggers for everyday lounging or city strolls.",
      image: "/images/categories/zero/joggers.jpg",
    },
    {
      name: "Shorts",
      slug: "shorts",
      description: "Everyday sweat shorts, cargo shorts, and lightweight linen shorts.",
      image: "/images/categories/zero/shorts.jpg",
    },
    {
      name: "Jackets & Outerwear",
      slug: "jackets",
      description: "Bomber jackets, chore coats, and lightweight windbreakers.",
      image: "/images/categories/zero/jackets-and-outerwear.jpg",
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

  // 4. Products seeded to zero (no mock or generated numbers)
  // Ensures all categories start with 0 products
  await Product.deleteMany({});
  await Variant.deleteMany({});
  console.log(`✅ All categories seeded with 0 products (mock products reset to zero).`);
  console.log("✨ Seeding completed!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
