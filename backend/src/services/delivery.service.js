import crypto from "crypto";
import { User, USER_ROLES } from "../models/user.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/apiError.js";
import { sendDeliveryOtpEmail, isEmailConfigured } from "./notification.service.js";

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function sanitizeUser(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    phone: u.phone,
    address: u.address || "",
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
  };
}

// --- Owner: Delivery Boy CRUD ---
export async function listDeliveryBoys() {
  const boys = await User.find({ role: USER_ROLES.DELIVERY_BOY }).sort({ createdAt: -1 });
  return boys.map(sanitizeUser);
}

export async function createDeliveryBoy({ name, email, phone, address = "", password }) {
  if (!name || !email || !phone || !password || String(password).length < 8) {
    throw new ApiError(422, "name, email, phone, and password (min 8 chars) are required", "VALIDATION_ERROR");
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) throw new ApiError(409, "An account with this email already exists", "EMAIL_EXISTS");

  const boy = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    phone: String(phone).trim(),
    address: String(address).trim(),
    password,
    role: USER_ROLES.DELIVERY_BOY,
    isActive: true,
  });
  return sanitizeUser(boy);
}

export async function getDeliveryBoyById(id) {
  const boy = await User.findOne({ _id: id, role: USER_ROLES.DELIVERY_BOY });
  if (!boy) throw new ApiError(404, "Delivery boy not found", "NOT_FOUND");
  const orders = await Order.find({ assignedDeliveryBoyId: id }).sort({ createdAt: -1 }).limit(30);
  return { deliveryBoy: sanitizeUser(boy), orders };
}

export async function updateDeliveryBoy(id, data) {
  const boy = await User.findOne({ _id: id, role: USER_ROLES.DELIVERY_BOY });
  if (!boy) throw new ApiError(404, "Delivery boy not found", "NOT_FOUND");
  if (data.name !== undefined) boy.name = String(data.name).trim();
  if (data.phone !== undefined) boy.phone = String(data.phone).trim();
  if (data.address !== undefined) boy.address = String(data.address).trim();
  if (data.isActive !== undefined) boy.isActive = Boolean(data.isActive);
  await boy.save();
  return sanitizeUser(boy);
}

export async function toggleDeliveryBoyStatus(id, isActive) {
  const boy = await User.findOne({ _id: id, role: USER_ROLES.DELIVERY_BOY });
  if (!boy) throw new ApiError(404, "Delivery boy not found", "NOT_FOUND");
  boy.isActive = typeof isActive === "boolean" ? isActive : !boy.isActive;
  await boy.save();
  return sanitizeUser(boy);
}

// --- Owner: Assign Order ---
export async function assignOrderToDeliveryBoy(orderId, deliveryBoyId, ownerId) {
  const [order, boy] = await Promise.all([
    Order.findById(orderId),
    User.findOne({ _id: deliveryBoyId, role: USER_ROLES.DELIVERY_BOY }),
  ]);

  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (["Cancelled", "Delivered"].includes(order.status)) {
    throw new ApiError(409, `Cannot assign a ${order.status} order`, "ORDER_NOT_ASSIGNABLE");
  }
  if (!boy) throw new ApiError(404, "Delivery boy not found", "DELIVERY_BOY_NOT_FOUND");
  if (!boy.isActive) {
    throw new ApiError(409, "Cannot assign order to an inactive delivery boy", "DELIVERY_BOY_INACTIVE");
  }

  order.assignedDeliveryBoyId = boy._id;
  order.assignmentHistory.push({ deliveryBoyId: boy._id, assignedBy: ownerId, assignedAt: new Date() });
  order.timeline.push({
    status: order.status,
    note: `Assigned to delivery boy: ${boy.name}`,
    updatedBy: ownerId,
  });
  await order.save();
  return order;
}

// --- Delivery Boy Portal ---
export async function getDeliveryDashboard(deliveryBoyId) {
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);

  const [assignedCount, pendingCount, deliveredCount, todayDeliveries, codAgg, recent] =
    await Promise.all([
      Order.countDocuments({ assignedDeliveryBoyId: deliveryBoyId }),
      Order.countDocuments({
        assignedDeliveryBoyId: deliveryBoyId,
        status: { $nin: ["Delivered", "Cancelled"] },
      }),
      Order.countDocuments({ assignedDeliveryBoyId: deliveryBoyId, status: "Delivered" }),
      Order.countDocuments({
        assignedDeliveryBoyId: deliveryBoyId,
        status: "Delivered",
        deliveredAt: { $gte: startToday },
      }),
      Order.aggregate([
        { $match: { assignedDeliveryBoyId: new User({ _id: deliveryBoyId })._id, codCollected: true } },
        { $group: { _id: null, total: { $sum: "$codCollectedAmount" } } },
      ]),
      Order.find({ assignedDeliveryBoyId: deliveryBoyId }).sort({ updatedAt: -1 }).limit(8),
    ]);

  return {
    assignedCount,
    pendingCount,
    deliveredCount,
    todayDeliveries,
    codCollectedTotal: Math.round((codAgg[0]?.total || 0) * 100) / 100,
    recentOrders: recent,
  };
}

export async function getAssignedOrders(deliveryBoyId) {
  return Order.find({ assignedDeliveryBoyId: deliveryBoyId }).sort({ createdAt: -1 });
}

export async function getAssignedOrderDetail(orderId, deliveryBoyId) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (!order.assignedDeliveryBoyId || order.assignedDeliveryBoyId.toString() !== deliveryBoyId) {
    throw new ApiError(403, "You can only access orders assigned to you", "FORBIDDEN");
  }
  return order;
}

export async function updateDeliveryOrderStatus(orderId, deliveryBoyId, nextStatus, reason = "") {
  const order = await getAssignedOrderDetail(orderId, deliveryBoyId);

  if (nextStatus === "Out for Delivery") {
    const otp = generateSixDigitOtp();
    order.deliveryOtpHash = hashOtp(otp);
    order.deliveryOtpExp = new Date(Date.now() + OTP_EXPIRY_MS);
    order.deliveryOtpAttempts = 0;
    order.status = "Out for Delivery";
    order.timeline.push({ status: "Out for Delivery", note: "Started delivery", updatedBy: deliveryBoyId });
    await order.save();

    if (isEmailConfigured() && order.customerSnapshot?.email) {
      await sendDeliveryOtpEmail({
        to: order.customerSnapshot.email,
        orderNumber: order.orderNumber,
        otp,
      });
    }
    return order;
  }

  if (nextStatus === "Failed") {
    order.deliveryFailureReason = String(reason || "Delivery failed").trim();
    order.timeline.push({
      status: order.status,
      note: `Delivery failed: ${order.deliveryFailureReason}`,
      updatedBy: deliveryBoyId,
    });
    await order.save();
    return order;
  }

  throw new ApiError(
    400,
    "Invalid status action. Use verify-otp endpoint to mark Delivered.",
    "INVALID_DELIVERY_STATUS"
  );
}

export async function verifyDeliveryOtpAndComplete(orderId, deliveryBoyId, otp) {
  const order = await Order.findById(orderId).select("+deliveryOtpHash");
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (!order.assignedDeliveryBoyId || order.assignedDeliveryBoyId.toString() !== deliveryBoyId) {
    throw new ApiError(403, "You can only verify OTP for assigned orders", "FORBIDDEN");
  }
  if (order.status === "Delivered") {
    throw new ApiError(409, "Order is already delivered", "ALREADY_DELIVERED");
  }
  if (!order.deliveryOtpHash || !order.deliveryOtpExp) {
    throw new ApiError(400, "No delivery OTP generated for this order", "OTP_NOT_GENERATED");
  }
  if (order.deliveryOtpAttempts >= MAX_OTP_ATTEMPTS) {
    throw new ApiError(429, "Maximum OTP verification attempts exceeded", "OTP_MAX_ATTEMPTS");
  }
  if (Date.now() > new Date(order.deliveryOtpExp).getTime()) {
    throw new ApiError(400, "Delivery OTP has expired", "OTP_EXPIRED");
  }

  const submittedHash = hashOtp(otp);
  if (submittedHash !== order.deliveryOtpHash) {
    order.deliveryOtpAttempts += 1;
    await order.save();
    throw new ApiError(400, "Invalid delivery OTP", "INVALID_OTP");
  }

  order.status = "Delivered";
  order.deliveredAt = new Date();
  order.deliveryOtpHash = null;
  order.deliveryOtpExp = null;
  order.timeline.push({ status: "Delivered", note: "Delivered with verified OTP", updatedBy: deliveryBoyId });
  await order.save();

  const safeOrder = order.toObject();
  delete safeOrder.deliveryOtpHash;
  return safeOrder;
}

export async function collectCodForOrder(orderId, deliveryBoyId, amount) {
  const order = await getAssignedOrderDetail(orderId, deliveryBoyId);
  if (order.paymentMethod !== "cod") {
    throw new ApiError(400, "COD collection is not allowed for online-paid orders", "NOT_COD_ORDER");
  }
  if (order.codCollected) {
    throw new ApiError(409, "COD has already been collected for this order", "COD_ALREADY_COLLECTED");
  }
  const collected = Number(amount);
  if (Number.isNaN(collected) || Math.abs(collected - order.grandTotal) > 0.01) {
    throw new ApiError(
      422,
      `Collected amount must match order payable amount (₹${order.grandTotal})`,
      "AMOUNT_MISMATCH"
    );
  }

  order.codCollected = true;
  order.codCollectedAmount = collected;
  order.codCollectedAt = new Date();
  order.paymentStatus = "Paid";
  order.timeline.push({
    status: order.status,
    note: `COD collected: ₹${collected}`,
    updatedBy: deliveryBoyId,
  });
  await order.save();
  return order;
}
