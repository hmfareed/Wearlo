import mongoose, { Schema, Document, Model } from "mongoose";

export type InventoryTransactionType =
  | "STOCK_ADDED"
  | "STOCK_REMOVED"
  | "ORDER_PLACED"
  | "ORDER_CANCELLED"
  | "RETURNED"
  | "MANUAL_ADJUSTMENT";

export interface IInventoryTransaction extends Document {
  productId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  type: InventoryTransactionType;
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reference?: string;
  notes?: string;
  createdAt: Date;
}

const InventoryTransactionSchema = new Schema<IInventoryTransaction>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "Variant",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "STOCK_ADDED",
        "STOCK_REMOVED",
        "ORDER_PLACED",
        "ORDER_CANCELLED",
        "RETURNED",
        "MANUAL_ADJUSTMENT",
      ],
      required: true,
      index: true,
    },
    quantityChange: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    reference: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const InventoryTransaction: Model<IInventoryTransaction> =
  mongoose.models.InventoryTransaction ||
  mongoose.model<IInventoryTransaction>(
    "InventoryTransaction",
    InventoryTransactionSchema
  );
