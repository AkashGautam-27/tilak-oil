import mongoose from "mongoose";

const inventoryMovementSchema = new mongoose.Schema(
  {
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variantSku: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: ["in", "out", "adjustment", "purchase"],
      required: true,
    },
    qtyChange: {
      type: Number,
      required: true,
    },
    prevQty: {
      type: Number,
      required: true,
    },
    newQty: {
      type: Number,
      required: true,
    },
    refType: {
      type: String,
      trim: true,
      default: "manual",
    },
    refId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    reason: {
      type: String,
      trim: true,
      default: "",
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

inventoryMovementSchema.index({ inventoryId: 1, createdAt: -1 });
inventoryMovementSchema.index({ productId: 1, createdAt: -1 });

export const InventoryMovement =
  mongoose.models.InventoryMovement ||
  mongoose.model("InventoryMovement", inventoryMovementSchema);
