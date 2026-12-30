import mongoose from "mongoose";
import { ReturnRequest } from "../models/return.model.js";
import { Order } from "../models/order.model.js";
import { ApiError } from "../utils/apiError.js";
import { adjustStock } from "./inventory.service.js";
import { createInAppNotification } from "./notification.service.js";

export async function getEligibleOrdersForReturn(customerId) {
  return Order.find({ customerId, status: "Delivered" }).sort({ deliveredAt: -1, createdAt: -1 });
}

export async function createReturnRequest({ orderId, items: rawItems, reason, description = "" }, customerId) {
  if (!orderId || !reason || !Array.isArray(rawItems) || rawItems.length === 0) {
    throw new ApiError(422, "orderId, reason, and at least one item are required", "VALIDATION_ERROR");
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (order.customerId.toString() !== customerId) {
    throw new ApiError(403, "You can only request returns for your own orders", "FORBIDDEN");
  }
  if (order.status !== "Delivered") {
    throw new ApiError(409, "Only delivered orders are eligible for return", "ORDER_NOT_DELIVERABLE_RETURN");
  }

  // Sum quantities already requested (non-rejected) for this order
  const existingReturns = await ReturnRequest.find({
    orderId: order._id,
    status: { $ne: "Rejected" },
  });
  const returnedBySku = {};
  for (const r of existingReturns) {
    for (const it of r.items) {
      returnedBySku[it.variantSku] = (returnedBySku[it.variantSku] || 0) + it.qty;
    }
  }

  const items = [];
  let refundAmount = 0;

  for (const raw of rawItems) {
    const sku = String(raw.variantSku || "").trim().toUpperCase();
    const qty = Number(raw.qty);
    const ordered = order.items.find((i) => i.variantSku === sku);
    if (!ordered) {
      throw new ApiError(400, `Item SKU ${sku} was not part of this order`, "INVALID_RETURN_ITEM");
    }
    const alreadyReturned = returnedBySku[sku] || 0;
    const maxReturnable = ordered.qty - alreadyReturned;
    if (Number.isNaN(qty) || qty < 1 || qty > maxReturnable) {
      throw new ApiError(
        409,
        `Invalid return quantity for ${sku}. Maximum returnable: ${maxReturnable}`,
        "INVALID_RETURN_QTY"
      );
    }

    const lineTotal = Math.round(ordered.unitPrice * qty * 100) / 100;
    refundAmount += lineTotal;
    items.push({
      productId: ordered.productId,
      variantSku: sku,
      name: ordered.name,
      qty,
      unitPrice: ordered.unitPrice,
      lineTotal,
    });
  }

  const ret = await ReturnRequest.create({
    orderId: order._id,
    orderNumber: order.orderNumber,
    customerId,
    items,
    reason: String(reason).trim(),
    description: String(description).trim(),
    status: "Requested",
    refundAmount: Math.round(refundAmount * 100) / 100,
    refundStatus: "None",
    stockRestored: false,
  });

  await createInAppNotification({
    userId: customerId,
    role: "customer",
    type: "return_requested",
    title: "Return Request Submitted",
    message: `Return request for order ${order.orderNumber} has been submitted.`,
    dedupeKey: `ret-req-${ret._id}`,
    refType: "return",
    refId: ret._id,
  });

  return ret;
}

export async function listMyReturns(customerId) {
  return ReturnRequest.find({ customerId }).sort({ createdAt: -1 });
}

export async function listAllReturns({ status = "all" } = {}) {
  const filter = {};
  if (status && status !== "all") filter.status = status;
  return ReturnRequest.find(filter)
    .populate("customerId", "name email phone")
    .sort({ createdAt: -1 });
}

export async function getReturnByIdForUser(id, user) {
  const ret = await ReturnRequest.findById(id).populate("customerId", "name email phone");
  if (!ret) throw new ApiError(404, "Return request not found", "RETURN_NOT_FOUND");
  if (user.role !== "owner" && ret.customerId._id.toString() !== user.id) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
  return ret;
}

export async function approveReturn(id, ownerId) {
  const ret = await ReturnRequest.findById(id);
  if (!ret) throw new ApiError(404, "Return request not found", "RETURN_NOT_FOUND");
  if (ret.status !== "Requested") {
    throw new ApiError(409, `Cannot approve return in status ${ret.status}`, "INVALID_STATUS");
  }
  ret.status = "Approved";
  ret.processedBy = ownerId;
  await ret.save();
  return ret;
}

export async function rejectReturn(id, ownerId, rejectionReason = "") {
  const ret = await ReturnRequest.findById(id);
  if (!ret) throw new ApiError(404, "Return request not found", "RETURN_NOT_FOUND");
  if (ret.status !== "Requested") {
    throw new ApiError(409, `Cannot reject return in status ${ret.status}`, "INVALID_STATUS");
  }
  ret.status = "Rejected";
  ret.rejectionReason = String(rejectionReason).trim();
  ret.processedBy = ownerId;
  await ret.save();
  return ret;
}

export async function receiveReturnItems(id, ownerId) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const ret = await ReturnRequest.findById(id).session(session);
      if (!ret) throw new ApiError(404, "Return request not found", "RETURN_NOT_FOUND");
      if (ret.status !== "Approved") {
        throw new ApiError(409, "Only approved returns can have items received", "INVALID_STATUS");
      }
      if (ret.stockRestored) {
        throw new ApiError(409, "Stock has already been restored for this return", "ALREADY_RESTOCKED");
      }

      for (const item of ret.items) {
        await adjustStock(
          {
            productId: item.productId,
            variantSku: item.variantSku,
            type: "in",
            qtyChange: item.qty,
            refType: "return",
            refId: ret._id,
            reason: `Returned items accepted (${ret.orderNumber})`,
            performedBy: ownerId,
          },
          session
        );
      }

      ret.stockRestored = true;
      ret.status = "Items Received";
      ret.processedBy = ownerId;
      await ret.save({ session });
      result = ret;
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function updateRefundStatus(id, ownerId, refundStatus) {
  const ret = await ReturnRequest.findById(id);
  if (!ret) throw new ApiError(404, "Return request not found", "RETURN_NOT_FOUND");
  if (!["Items Received", "Refund Initiated", "Refunded"].includes(ret.status)) {
    throw new ApiError(409, "Items must be received before updating refund status", "INVALID_STATUS");
  }
  if (ret.refundStatus === "Completed") {
    throw new ApiError(409, "Refund is already completed", "REFUND_ALREADY_COMPLETED");
  }
  if (refundStatus === "Initiated") {
    ret.refundStatus = "Initiated";
    ret.status = "Refund Initiated";
  } else if (refundStatus === "Completed") {
    ret.refundStatus = "Completed";
    ret.status = "Refunded";
  } else {
    throw new ApiError(422, "Invalid refundStatus (Initiated or Completed)", "VALIDATION_ERROR");
  }
  ret.processedBy = ownerId;
  await ret.save();
  return ret;
}
