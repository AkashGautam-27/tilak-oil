import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    variantSku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    availableQty: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Available quantity cannot be negative"],
    },
    reservedQty: {
      type: Number,
      default: 0,
      min: [0, "Reserved quantity cannot be negative"],
    },
    reorderLevel: {
      type: Number,
      default: 5,
      min: [0, "Reorder level cannot be negative"],
    },
    lastStockUpdate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

inventorySchema.index({ productId: 1 });
inventorySchema.index({ availableQty: 1, reorderLevel: 1 });

export const Inventory = mongoose.models.Inventory || mongoose.model("Inventory", inventorySchema);
