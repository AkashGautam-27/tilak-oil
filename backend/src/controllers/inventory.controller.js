import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  listInventory,
  listLowStock,
  listMovements,
  adjustStock,
} from "../services/inventory.service.js";

export const getInventory = asyncHandler(async (req, res) => {
  const result = await listInventory(req.query);
  return sendSuccess(res, { message: "Inventory fetched", data: result.items, pagination: result.pagination });
});

export const getLowStock = asyncHandler(async (_req, res) => {
  const data = await listLowStock();
  return sendSuccess(res, { message: "Low stock items fetched", data });
});

export const getMovements = asyncHandler(async (req, res) => {
  const result = await listMovements(req.query);
  return sendSuccess(res, { message: "Inventory movements fetched", data: result.items, pagination: result.pagination });
});

export const postAdjustStock = asyncHandler(async (req, res) => {
  const { productId, variantId, variantSku, type, qtyChange, reorderLevel, reason } = req.body || {};
  if (!productId || !variantSku || !["in", "out", "adjustment"].includes(type)) {
    throw new ApiError(422, "productId, variantSku, and valid type (in/out/adjustment) are required", "VALIDATION_ERROR");
  }

  let signedDelta = Number(qtyChange);
  if (Number.isNaN(signedDelta) || signedDelta === 0) {
    throw new ApiError(422, "qtyChange must be a non-zero number", "VALIDATION_ERROR");
  }
  if (type === "in") signedDelta = Math.abs(signedDelta);
  if (type === "out") signedDelta = -Math.abs(signedDelta);

  const data = await adjustStock({
    productId,
    variantId: variantId || null,
    variantSku,
    type,
    qtyChange: signedDelta,
    reorderLevel,
    refType: "manual",
    reason,
    performedBy: req.user.id,
  });

  return sendSuccess(res, { message: "Stock updated successfully", data });
});
