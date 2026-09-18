import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDeliveryZone extends Document {
  name: string;
  fee: number;
  estimatedDays: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DeliveryZoneSchema = new Schema<IDeliveryZone>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedDays: {
      type: String,
      required: true,
      default: "2-3 business days",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const DeliveryZone: Model<IDeliveryZone> =
  mongoose.models.DeliveryZone ||
  mongoose.model<IDeliveryZone>("DeliveryZone", DeliveryZoneSchema);
