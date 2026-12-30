import mongoose from "mongoose";

const saleItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variantSku: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    brandName: { type: String, default: "" },
    qty: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    saleType: { type: String, enum: ["pos", "online"], default: "pos" },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", unique: true, sparse: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    customerSnapshot: {
      name: { type: String, default: "Walk-in Customer" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    items: {
      type: [saleItemSchema],
      validate: [(arr) => arr.length > 0, "Sale must have at least one item"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    taxAmount: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["cash", "upi", "card", "cod", "razorpay"], required: true },
    paymentStatus: { type: String, enum: ["Paid", "Pending"], default: "Paid" },
    idempotencyKey: { type: String, unique: true, sparse: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

saleSchema.index({ createdAt: -1 });
saleSchema.index({ paymentMethod: 1, paymentStatus: 1 });

export const Sale = mongoose.models.Sale || mongoose.model("Sale", saleSchema);
