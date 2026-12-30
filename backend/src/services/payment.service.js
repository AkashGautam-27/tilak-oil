import crypto from "crypto";
import { Order } from "../models/order.model.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

export function isRazorpayConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

export function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (!env.razorpayKeySecret) {
    throw new ApiError(500, "Razorpay is not configured on the server", "RAZORPAY_NOT_CONFIGURED");
  }
  const expected = crypto
    .createHmac("sha256", env.razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  return expected === razorpaySignature;
}

export async function createRazorpayOrder(orderId, customerId) {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      500,
      "Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
      "RAZORPAY_NOT_CONFIGURED"
    );
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (order.customerId.toString() !== customerId) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
  if (order.paymentStatus === "Paid") {
    throw new ApiError(409, "Order is already paid", "ALREADY_PAID");
  }

  const amountPaise = Math.round(order.grandTotal * 100);
  const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: order.orderNumber,
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new ApiError(502, data?.error?.description || "Failed to create Razorpay order", "RAZORPAY_ERROR");
  }

  order.razorpayOrderId = data.id;
  await order.save();

  return {
    razorpayOrderId: data.id,
    amount: data.amount,
    currency: data.currency,
    keyId: env.razorpayKeyId,
  };
}

export async function verifyAndCapturePayment({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  customerId,
}) {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found", "ORDER_NOT_FOUND");
  if (order.customerId.toString() !== customerId) {
    throw new ApiError(403, "Forbidden", "FORBIDDEN");
  }
  if (order.paymentStatus === "Paid") {
    return order; // idempotent
  }

  const isValid = verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!isValid) {
    order.paymentStatus = "Failed";
    await order.save();
    throw new ApiError(400, "Invalid Razorpay payment signature", "INVALID_SIGNATURE");
  }

  order.paymentStatus = "Paid";
  order.razorpayOrderId = razorpayOrderId;
  order.razorpayPaymentId = razorpayPaymentId;
  if (order.status === "Pending") {
    order.status = "Confirmed";
    order.timeline.push({ status: "Confirmed", note: "Online payment verified via Razorpay" });
  }
  await order.save();
  return order;
}

export async function processRazorpayWebhook(rawBody, signature) {
  if (!env.razorpayWebhookSecret) {
    throw new ApiError(500, "Razorpay webhook secret not configured", "WEBHOOK_NOT_CONFIGURED");
  }
  const expected = crypto
    .createHmac("sha256", env.razorpayWebhookSecret)
    .update(rawBody)
    .digest("hex");

  if (expected !== signature) {
    throw new ApiError(400, "Invalid webhook signature", "INVALID_WEBHOOK_SIGNATURE");
  }

  const event = JSON.parse(rawBody);
  const payment = event?.payload?.payment?.entity;
  if (!payment?.order_id) return { handled: false };

  const order = await Order.findOne({ razorpayOrderId: payment.order_id });
  if (!order) return { handled: false };

  if (event.event === "payment.captured" && order.paymentStatus !== "Paid") {
    order.paymentStatus = "Paid";
    order.razorpayPaymentId = payment.id;
    await order.save();
  } else if (event.event === "payment.failed" && order.paymentStatus === "Pending") {
    order.paymentStatus = "Failed";
    await order.save();
  }

  return { handled: true };
}
