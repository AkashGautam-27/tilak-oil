import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { Notification } from "../models/notification.model.js";
import { ApiError } from "../utils/apiError.js";

export function isEmailConfigured() {
  return Boolean(env.emailUser && env.emailAppPassword);
}

function getTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: env.emailUser,
      pass: env.emailAppPassword,
    },
  });
}

export async function sendDeliveryOtpEmail({ to, orderNumber, otp }) {
  if (!isEmailConfigured()) {
    throw new ApiError(
      500,
      "Email service is not configured. Set EMAIL_USER and EMAIL_APP_PASSWORD in backend/.env.",
      "EMAIL_NOT_CONFIGURED"
    );
  }
  try {
    await getTransporter().sendMail({
      from: `"Tilak Oil" <${env.emailUser}>`,
      to,
      subject: `Delivery OTP for Order ${orderNumber}`,
      text: `Your Tilak Oil delivery confirmation OTP for order ${orderNumber} is ${otp}. Valid for 5 minutes.`,
      html: `<p>Your <strong>Tilak Oil</strong> delivery confirmation OTP for order <strong>${orderNumber}</strong> is:</p><h2 style="letter-spacing:4px;font-family:monospace;">${otp}</h2><p>Valid for <strong>5 minutes</strong>.</p>`,
    });
    return { sent: true };
  } catch (error) {
    throw new ApiError(502, `Failed to send delivery OTP email: ${error.message}`, "EMAIL_SEND_FAILED");
  }
}

export async function sendBrandedEmail({ to, subject, heading, body }) {
  if (!isEmailConfigured() || !to) return { sent: false };
  try {
    await getTransporter().sendMail({
      from: `"Tilak Oil" <${env.emailUser}>`,
      to,
      subject: `[Tilak Oil] ${subject}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;"><div style="background:#0F294A;color:#fff;padding:16px 24px;"><h2 style="margin:0;">Tilak Oil</h2></div><div style="padding:24px;color:#111827;"><h3>${heading}</h3><p>${body}</p></div></div>`,
    });
    return { sent: true };
  } catch (error) {
    console.error("[notification] Email send failed safely:", error.message);
    return { sent: false, error: error.message };
  }
}

export async function createInAppNotification({
  userId,
  role,
  type,
  title,
  message,
  dedupeKey,
  refType = "",
  refId = null,
}) {
  try {
    if (dedupeKey) {
      const existing = await Notification.findOne({ dedupeKey });
      if (existing) return existing;
    }
    return await Notification.create({
      userId,
      role,
      type,
      title,
      message,
      ...(dedupeKey ? { dedupeKey } : {}),
      refType,
      refId,
    });
  } catch (err) {
    if (err.code === 11000 && dedupeKey) {
      return Notification.findOne({ dedupeKey });
    }
    console.error("[notification] In-app notification failed safely:", err.message);
    return null;
  }
}

export async function listUserNotifications(userId, { page = 1, limit = 20 } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Notification.countDocuments({ userId }),
    Notification.countDocuments({ userId, isRead: false }),
  ]);
  return {
    items,
    unreadCount,
    pagination: { page: safePage, limit: safeLimit, total, totalPages: Math.max(1, Math.ceil(total / safeLimit)) },
  };
}

export async function getUnreadCount(userId) {
  return Notification.countDocuments({ userId, isRead: false });
}

export async function markNotificationRead(id, userId) {
  const notif = await Notification.findOneAndUpdate(
    { _id: id, userId },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!notif) throw new ApiError(404, "Notification not found", "NOTIFICATION_NOT_FOUND");
  return notif;
}

export async function markAllNotificationsRead(userId) {
  await Notification.updateMany({ userId, isRead: false }, { $set: { isRead: true } });
  return { marked: true };
}
