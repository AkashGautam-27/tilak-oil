import mongoose from "mongoose";
import { Purchase } from "../models/purchase.model.js";
import { Supplier } from "../models/supplier.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/apiError.js";
import { adjustStock } from "./inventory.service.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listPurchases({ page = 1, limit = 10, search = "", status = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    filter.invoiceNumber = new RegExp(escapeRegex(String(search).trim()), "i");
  }
  if (["draft", "received", "cancelled"].includes(status)) {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    Purchase.find(filter)
      .populate("supplierId", "name companyName phone")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Purchase.countDocuments(filter),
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

export async function getPurchaseById(id) {
  const purchase = await Purchase.findById(id)
    .populate("supplierId", "name companyName phone email address gstNumber")
    .populate("createdBy", "name email");
  if (!purchase) throw new ApiError(404, "Purchase not found", "PURCHASE_NOT_FOUND");
  return purchase;
}

export async function createPurchase(data, userId) {
  const supplier = await Supplier.findById(data.supplierId);
  if (!supplier) throw new ApiError(404, "Supplier not found", "SUPPLIER_NOT_FOUND");

  const rawItems = Array.isArray(data.items) ? data.items : [];
  if (rawItems.length === 0) {
    throw new ApiError(422, "At least one purchase item is required", "VALIDATION_ERROR");
  }

  const items = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    const product = await Product.findById(raw.productId);
    if (!product) throw new ApiError(404, `Product not found: ${raw.productId}`, "PRODUCT_NOT_FOUND");

    const qty = Number(raw.qty);
    const unitPrice = Number(raw.unitPrice);
    if (Number.isNaN(qty) || qty < 1 || Number.isNaN(unitPrice) || unitPrice < 0) {
      throw new ApiError(422, "Invalid quantity or unit price in purchase items", "VALIDATION_ERROR");
    }

    const lineTotal = Math.round(qty * unitPrice * 100) / 100;
    subtotal += lineTotal;

    items.push({
      productId: product._id,
      variantId: raw.variantId || null,
      variantSku: String(raw.variantSku || product.sku).trim().toUpperCase(),
      name: String(raw.name || product.name).trim(),
      qty,
      unitPrice,
      lineTotal,
    });
  }

  const taxTotal = Math.max(0, Number(data.taxTotal) || 0);
  const grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;

  const purchase = await Purchase.create({
    supplierId: supplier._id,
    invoiceNumber: String(data.invoiceNumber || "").trim().toUpperCase(),
    purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : new Date(),
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    taxTotal,
    grandTotal,
    status: "draft",
    notes: String(data.notes || "").trim(),
    createdBy: userId,
  });

  return getPurchaseById(purchase._id);
}

export async function receivePurchase(id, userId) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const purchase = await Purchase.findById(id).session(session);
      if (!purchase) throw new ApiError(404, "Purchase not found", "PURCHASE_NOT_FOUND");
      if (purchase.status === "received") {
        throw new ApiError(409, "Purchase has already been received", "ALREADY_RECEIVED");
      }
      if (purchase.status === "cancelled") {
        throw new ApiError(409, "Cannot receive a cancelled purchase", "PURCHASE_CANCELLED");
      }

      for (const item of purchase.items) {
        await adjustStock(
          {
            productId: item.productId,
            variantId: item.variantId,
            variantSku: item.variantSku,
            type: "purchase",
            qtyChange: item.qty,
            refType: "purchase",
            refId: purchase._id,
            reason: `Purchase received (${purchase.invoiceNumber})`,
            performedBy: userId,
          },
          session
        );
      }

      purchase.status = "received";
      purchase.receivedAt = new Date();
      await purchase.save({ session });
      result = purchase;
    });
    return getPurchaseById(result._id);
  } finally {
    await session.endSession();
  }
}

export async function cancelPurchase(id) {
  const purchase = await Purchase.findById(id);
  if (!purchase) throw new ApiError(404, "Purchase not found", "PURCHASE_NOT_FOUND");
  if (purchase.status === "received") {
    throw new ApiError(409, "Cannot cancel a purchase that has already been received", "ALREADY_RECEIVED");
  }
  if (purchase.status === "cancelled") {
    throw new ApiError(409, "Purchase is already cancelled", "ALREADY_CANCELLED");
  }

  purchase.status = "cancelled";
  purchase.cancelledAt = new Date();
  await purchase.save();
  return getPurchaseById(purchase._id);
}
