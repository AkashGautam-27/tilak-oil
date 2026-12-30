import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const PAYMENT_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    variantSku: { type: String, required: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    variantName: { type: String, default: "Standard" },
    qty: { type: Number, required: true, min: 1 },
    mrp: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: "" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customerSnapshot: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, default: "" },
    },
    deliveryAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
    },
    items: {
      type: [orderItemSchema],
      validate: [(arr) => arr.length > 0, "Order must contain at least one item"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountTotal: { type: Number, default: 0, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["cod", "razorpay"], required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "Pending" },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    status: { type: String, enum: ORDER_STATUSES, default: "Pending" },
    timeline: { type: [timelineEntrySchema], default: [] },
    stockReserved: { type: Boolean, default: false },
    stockRestored: { type: Boolean, default: false },
    assignedDeliveryBoyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    assignmentHistory: {
      type: [
        {
          deliveryBoyId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
          assignedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    deliveryOtpHash: { type: String, select: false, default: null },
    deliveryOtpExp: { type: Date, default: null },
    deliveryOtpAttempts: { type: Number, default: 0 },
    deliveryFailureReason: { type: String, default: "" },
    deliveredAt: { type: Date, default: null },
    codCollected: { type: Boolean, default: false },
    codCollectedAmount: { type: Number, default: 0 },
    codCollectedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

orderSchema.index({ assignedDeliveryBoyId: 1, status: 1 });

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
