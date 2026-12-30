import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { adjustStock } from "./inventory.service.js";

const ALLOWED_TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Packed", "Cancelled"],
  Packed: ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

function generateOrderNumber() {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TO-${datePart}-${rand}-${Date.now().toString().slice(-3)}`;
}

export async function placeOrderFromCart({ customerId, deliveryAddress, paymentMethod = "cod" }) {
  if (!["cod", "razorpay"].includes(paymentMethod)) {
    throw new ApiError(422, "Invalid payment method", "VALIDATION_ERROR");
  }
  const { name, phone, street, city, state, pinCode } = deliveryAddress || {};
  if (!name || !phone || !street || !city || !state || !pinCode) {
    throw new ApiError(422, "Complete delivery address is required", "VALIDATION_ERROR");
  }

  const session = await mongoose.startSession();
  try {
    let createdOrder;
    await session.withTransaction(async () => {
      const [customer, cart] = await Promise.all([
        User.findById(customerId).session(session),
        Cart.findOne({ customerId }).session(session),
      ]);

      if (!customer) throw new ApiError(404, "Customer not found", "USER_NOT_FOUND");
      if (!cart || cart.items.length === 0) {
        throw new ApiError(400, "Your cart is empty", "EMPTY_CART");
      }

      const items = [];
      let subtotal = 0;
      let discountTotal = 0;

      for (const cartItem of cart.items) {
        const product = await Product.findOne({ _id: cartItem.productId, isActive: true }).session(session);
        if (!product) {
          throw new ApiError(404, "One or more products are no longer available", "PRODUCT_NOT_FOUND");
        }

        const variant = (product.variants || []).find(
          (v) => v.sku === cartItem.variantSku && v.isActive !== false
        );
        const unitPrice = variant ? variant.sellingPrice : product.sellingPrice;
        const mrp = variant ? variant.mrp : product.mrp;
        const lineTotal = Math.round(unitPrice * cartItem.qty * 100) / 100;

        subtotal += lineTotal;
        discountTotal += Math.max(0, (mrp - unitPrice) * cartItem.qty);

        // Reserve stock atomically inside transaction
        await adjustStock(
          {
            productId: product._id,
            variantSku: cartItem.variantSku,
            type: "out",
            qtyChange: -cartItem.qty,
            refType: "order",
            reason: "Stock reserved for customer order",
            performedBy: customerId,
          },
          session
        );

        items.push({
          productId: product._id,
          variantSku: cartItem.variantSku,
          name: product.name,
          variantName: variant ? variant.name : "Standard",
          qty: cartItem.qty,
          mrp,
          unitPrice,
          lineTotal,
        });
      }

      const roundedSubtotal = Math.round(subtotal * 100) / 100;
      const docs = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            customerId,
            customerSnapshot: {
              name: customer.name,
              email: customer.email,
              phone: customer.phone || phone,
            },
            deliveryAddress: { name, phone, street, city, state, pinCode },
            items,
            subtotal: roundedSubtotal,
            discountTotal: Math.round(discountTotal * 100) / 100,
            grandTotal: roundedSubtotal,
            paymentMethod,
            paymentStatus: "Pending",
            status: "Pending",
            timeline: [{ status: "Pending", note: "Order placed", updatedBy: customerId }],
            stockReserved: true,
            stockRestored: false,
          },
        ],
        { session }
      );

      cart.items = [];
      await cart.save({ session });
      createdOrder = docs[0];
    });

    return createdOrder;
  } finally {
    await session.endSession();
  }
}

export async function getMyOrders(customerId) {
  return Order.find({ customerId }).sort({ createdAt: -1 });
}

export async function listAllOrders({ page = 1, limit = 15, search = "", status = "all", paymentStatus = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));
  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ orderNumber: regex }, { "customerSnapshot.name": regex }, { "customerSnapshot.email": regex }];
  }
  if (status && status !== "all") filter.status = status;
  if (paymentStatus && paymentStatus !== "all") filter.paymentStatus = paymentStatus;

  const [items, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Order.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getOrderByIdForUser(id, user) {
  const order = await Order.findById(id);
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (user.role !== "owner" && order.customerId.toString() !== user.id) {
    throw new ApiError(403, "You do not have permission to view this order", "FORBIDDEN");
  }
  return order;
}

export async function updateOrderStatus(id, nextStatus, ownerId, note = "") {
  const session = await mongoose.startSession();
  try {
    let updated;
    await session.withTransaction(async () => {
      const order = await Order.findById(id).session(session);
      if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");

      const allowed = ALLOWED_TRANSITIONS[order.status] || [];
      if (!allowed.includes(nextStatus)) {
        throw new ApiError(
          409,
          `Invalid status transition from ${order.status} to ${nextStatus}`,
          "INVALID_STATUS_TRANSITION"
        );
      }

      if (nextStatus === "Cancelled" && order.stockReserved && !order.stockRestored) {
        for (const item of order.items) {
          await adjustStock(
            {
              productId: item.productId,
              variantSku: item.variantSku,
              type: "in",
              qtyChange: item.qty,
              refType: "order_cancel",
              refId: order._id,
              reason: `Stock restored on order cancellation (${order.orderNumber})`,
              performedBy: ownerId,
            },
            session
          );
        }
        order.stockRestored = true;
      }

      order.status = nextStatus;
      order.timeline.push({ status: nextStatus, note: note || `Status changed to ${nextStatus}`, updatedBy: ownerId });
      await order.save({ session });
      updated = order;
    });
    return updated;
  } finally {
    await session.endSession();
  }
}
