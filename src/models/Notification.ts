import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  userId?: mongoose.Types.ObjectId;
  target: "CUSTOMER" | "ADMIN";
  title: string;
  message: string;
  link?: string;
  type:
    | "ORDER_CONFIRMED"
    | "ORDER_SHIPPED"
    | "ORDER_DELIVERED"
    | "ORDER_CANCELLED"
    | "LOW_STOCK"
    | "PAYMENT_RECEIVED"
    | "PROMOTION"
    | "GENERAL";
  read: boolean;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    target: {
      type: String,
      enum: ["CUSTOMER", "ADMIN"],
      required: true,
      default: "CUSTOMER",
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    link: { type: String },
    type: {
      type: String,
      enum: [
        "ORDER_CONFIRMED",
        "ORDER_SHIPPED",
        "ORDER_DELIVERED",
        "ORDER_CANCELLED",
        "LOW_STOCK",
        "PAYMENT_RECEIVED",
        "PROMOTION",
        "GENERAL",
      ],
      default: "GENERAL",
      index: true,
    },
    read: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);
