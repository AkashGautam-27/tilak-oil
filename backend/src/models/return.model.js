import mongoose from "mongoose";

export const RETURN_STATUSES = [
  "Requested",
  "Approved",
  "Rejected",
  "Items Received",
  "Refund Initiated",
  "Refunded",
  "Completed",
];

const returnItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variantSku: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const returnSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    orderNumber: { type: String, required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: {
      type: [returnItemSchema],
      validate: [(arr) => arr.length > 0, "Return must include at least one item"],
    },
    reason: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    status: { type: String, enum: RETURN_STATUSES, default: "Requested" },
    rejectionReason: { type: String, trim: true, default: "" },
    refundAmount: { type: Number, required: true, min: 0 },
    refundStatus: { type: String, enum: ["None", "Initiated", "Completed"], default: "None" },
    stockRestored: { type: Boolean, default: false },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

returnSchema.index({ orderId: 1 });
returnSchema.index({ customerId: 1, createdAt: -1 });
returnSchema.index({ status: 1, createdAt: -1 });

export const ReturnRequest =
  mongoose.models.ReturnRequest || mongoose.model("ReturnRequest", returnSchema);
