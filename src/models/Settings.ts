import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISettings extends Document {
  storeName: string;
  currency: string;
  currencySymbol: string;
  lowStockThreshold: number;
  announcementBarText?: string;
  announcementBarActive: boolean;
  heroHeading?: string;
  heroSubheading?: string;
  heroImage?: string;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, default: "Wearlo" },
    currency: { type: String, default: "GHS" },
    currencySymbol: { type: String, default: "GH₵" },
    lowStockThreshold: { type: Number, default: 5 },
    announcementBarText: { type: String, default: "🔥 New Season Drop: Free Accra delivery on orders over GH₵ 500" },
    announcementBarActive: { type: Boolean, default: true },
    heroHeading: { type: String, default: "Wear Confidence. Define Your Style." },
    heroSubheading: {
      type: String,
      default: "Discover premium T-shirts, hoodies, and sweatshirts designed for comfort, quality, and everyday expression.",
    },
    heroImage: { type: String },
  },
  {
    timestamps: true,
  }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>("Settings", SettingsSchema);
