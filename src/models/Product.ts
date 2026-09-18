import mongoose, { Schema, Document, Model } from "mongoose";

export type ProductStatus = "DRAFT" | "ACTIVE" | "OUT_OF_STOCK" | "ARCHIVED";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  category: mongoose.Types.ObjectId;
  brand: string;
  images: string[];
  tags: string[];
  featured: boolean;
  status: ProductStatus;
  salesCount: number;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: { type: String, required: true },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    brand: { type: String, default: "Wearlo", trim: true },
    images: [{ type: String, required: true }],
    tags: [{ type: String, trim: true }],
    featured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ["DRAFT", "ACTIVE", "OUT_OF_STOCK", "ARCHIVED"],
      default: "ACTIVE",
      index: true,
    },
    salesCount: { type: Number, default: 0, index: true },
    viewCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

// Compound text index for fuzzy search across catalog
ProductSchema.index({
  name: "text",
  description: "text",
  tags: "text",
  brand: "text",
});

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
