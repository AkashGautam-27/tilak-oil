import mongoose from "mongoose";
import { Sale } from "../models/sale.model.js";
import { Product } from "../models/product.model.js";
import { Settings } from "../models/settings.model.js";
import { ApiError } from "../utils/apiError.js";
import { adjustStock } from "./inventory.service.js";

function generateInvoiceNumber(prefix = "INV") {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  return `${prefix}-${datePart}-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;
}

export async function createPosSale(data, ownerId) {
  const { items: rawItems, paymentMethod, customerSnapshot, discountAmount = 0, idempotencyKey } = data || {};
  if (!["cash", "upi", "card"].includes(paymentMethod)) {
    throw new ApiError(422, "Valid POS payment method (cash, upi, card) is required", "VALIDATION_ERROR");
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new ApiError(422, "Sale must have at least one item", "VALIDATION_ERROR");
  }

  if (idempotencyKey) {
    const existing = await Sale.findOne({ idempotencyKey });
    if (existing) return existing;
  }

  const settings = (await Settings.findOne()) || { invoicePrefix: "INV", defaultTaxRate: 0 };
  const session = await mongoose.startSession();
  try {
    let createdSale;
    await session.withTransaction(async () => {
      const items = [];
      let subtotal = 0;

      for (const raw of rawItems) {
        const product = await Product.findOne({ _id: raw.productId, isActive: true }).session(session);
        if (!product) throw new ApiError(404, "Product not found or inactive", "PRODUCT_NOT_FOUND");

        const sku = String(raw.variantSku || product.sku).trim().toUpperCase();
        const variant = (product.variants || []).find((v) => v.sku === sku && v.isActive !== false);
        const qty = Number(raw.qty);
        if (Number.isNaN(qty) || qty < 1) {
          throw new ApiError(422, "Item quantity must be at least 1", "VALIDATION_ERROR");
        }

        const unitPrice = variant ? variant.sellingPrice : product.sellingPrice;
        const mrp = variant ? variant.mrp : product.mrp;
        const lineTotal = Math.round(unitPrice * qty * 100) / 100;
        subtotal += lineTotal;

        await adjustStock(
          {
            productId: product._id,
            variantSku: sku,
            type: "out",
            qtyChange: -qty,
            refType: "pos_sale",
            reason: "POS walk-in sale",
            performedBy: ownerId,
          },
          session
        );

        items.push({
          productId: product._id,
          variantSku: sku,
          name: product.name,
          brandName: product.brandName || "",
          qty,
          mrp,
          unitPrice,
          lineTotal,
        });
      }

      const discountTotal = Math.max(0, Math.min(subtotal, Number(discountAmount) || 0));
      const taxable = Math.max(0, subtotal - discountTotal);
      const taxRate = Number(settings.defaultTaxRate) || 0;
      const taxAmount = Math.round(taxable * (taxRate / 100) * 100) / 100;
      const grandTotal = Math.round((taxable + taxAmount) * 100) / 100;

      const docs = await Sale.create(
        [
          {
            invoiceNumber: generateInvoiceNumber(settings.invoicePrefix || "INV"),
            saleType: "pos",
            customerSnapshot: {
              name: customerSnapshot?.name?.trim() || "Walk-in Customer",
              phone: customerSnapshot?.phone?.trim() || "",
              email: customerSnapshot?.email?.trim() || "",
            },
            items,
            subtotal: Math.round(subtotal * 100) / 100,
            discountTotal: Math.round(discountTotal * 100) / 100,
            taxRate,
            taxAmount,
            grandTotal,
            paymentMethod,
            paymentStatus: "Paid",
            ...(idempotencyKey ? { idempotencyKey } : {}),
            createdBy: ownerId,
          },
        ],
        { session }
      );
      createdSale = docs[0];
    });
    return createdSale;
  } finally {
    await session.endSession();
  }
}

export async function listSales({ page = 1, limit = 20, search = "", paymentMethod = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const filter = {};
  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ invoiceNumber: regex }, { "customerSnapshot.name": regex }];
  }
  if (paymentMethod && paymentMethod !== "all") filter.paymentMethod = paymentMethod;

  const [items, total] = await Promise.all([
    Sale.find(filter).sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit),
    Sale.countDocuments(filter),
  ]);

  return {
    items,
    pagination: { page: safePage, limit: safeLimit, total, totalPages: Math.max(1, Math.ceil(total / safeLimit)) },
  };
}

export async function getSaleById(id) {
  const sale = await Sale.findById(id);
  if (!sale) throw new ApiError(404, "Sale not found", "SALE_NOT_FOUND");
  return sale;
}

export async function getInvoiceData(id) {
  const [sale, settings] = await Promise.all([
    getSaleById(id),
    Settings.findOne(),
  ]);
  return {
    sale,
    shop: settings || { shopName: "Tilak Oil", address: "", phone: "", email: "", gstin: "", defaultTaxRate: 0 },
  };
}
