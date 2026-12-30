import { Inventory } from "../models/inventory.model.js";
import { InventoryMovement } from "../models/inventoryMovement.model.js";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getOrCreateInventoryRecord(
  { productId, variantId = null, variantSku, reorderLevel = 5 },
  session = null
) {
  const sku = String(variantSku || "").trim().toUpperCase();
  const query = Inventory.findOne({ variantSku: sku });
  if (session) query.session(session);
  let record = await query;

  if (!record) {
    const product = await Product.findById(productId).session(session || null);
    if (!product) throw new ApiError(404, "Referenced product not found", "PRODUCT_NOT_FOUND");

    const docs = await Inventory.create(
      [
        {
          productId,
          variantId,
          variantSku: sku,
          availableQty: 0,
          reservedQty: 0,
          reorderLevel: Math.max(0, Number(reorderLevel) || 5),
          lastStockUpdate: new Date(),
        },
      ],
      session ? { session } : {}
    );
    record = docs[0];
  }

  return record;
}

export async function adjustStock(
  {
    productId,
    variantId = null,
    variantSku,
    type,
    qtyChange,
    reorderLevel,
    refType = "manual",
    refId = null,
    reason = "",
    performedBy,
  },
  session = null
) {
  const delta = Number(qtyChange);
  if (Number.isNaN(delta) || delta === 0) {
    throw new ApiError(422, "Quantity change must be a non-zero number", "VALIDATION_ERROR");
  }

  const record = await getOrCreateInventoryRecord(
    { productId, variantId, variantSku, reorderLevel },
    session
  );

  // Atomic conditional update to prevent negative stock under concurrency
  const filter =
    delta < 0
      ? { _id: record._id, availableQty: { $gte: Math.abs(delta) } }
      : { _id: record._id };

  const update = {
    $inc: { availableQty: delta },
    $set: {
      lastStockUpdate: new Date(),
      ...(reorderLevel !== undefined ? { reorderLevel: Math.max(0, Number(reorderLevel)) } : {}),
    },
  };

  const options = { new: true, ...(session ? { session } : {}) };
  const updated = await Inventory.findOneAndUpdate(filter, update, options);

  if (!updated) {
    throw new ApiError(
      409,
      `Insufficient stock for ${record.variantSku}. Available: ${record.availableQty}`,
      "INSUFFICIENT_STOCK"
    );
  }

  const prevQty = updated.availableQty - delta;
  await InventoryMovement.create(
    [
      {
        inventoryId: updated._id,
        productId: updated.productId,
        variantSku: updated.variantSku,
        type,
        qtyChange: delta,
        prevQty,
        newQty: updated.availableQty,
        refType,
        refId,
        reason: String(reason || "").trim(),
        performedBy,
      },
    ],
    session ? { session } : {}
  );

  return updated;
}

export async function listInventory({ page = 1, limit = 20, search = "", lowStock = false } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const filter = {};

  if (search && String(search).trim()) {
    filter.variantSku = new RegExp(escapeRegex(String(search).trim()), "i");
  }
  if (lowStock === true || lowStock === "true") {
    filter.$expr = { $lte: ["$availableQty", "$reorderLevel"] };
  }

  const [items, total] = await Promise.all([
    Inventory.find(filter)
      .populate("productId", "name sku brandName isActive")
      .sort({ lastStockUpdate: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Inventory.countDocuments(filter),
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

export async function listLowStock() {
  return Inventory.find({ $expr: { $lte: ["$availableQty", "$reorderLevel"] } })
    .populate("productId", "name sku brandName")
    .sort({ availableQty: 1 })
    .limit(100);
}

export async function listMovements({ page = 1, limit = 20, variantSku = "" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const filter = {};
  if (variantSku && String(variantSku).trim()) {
    filter.variantSku = String(variantSku).trim().toUpperCase();
  }

  const [items, total] = await Promise.all([
    InventoryMovement.find(filter)
      .populate("productId", "name sku")
      .populate("performedBy", "name email role")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    InventoryMovement.countDocuments(filter),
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
