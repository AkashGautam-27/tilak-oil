import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  listPurchases,
  getPurchaseById,
  createPurchase,
  receivePurchase,
  cancelPurchase,
} from "../services/purchase.service.js";

export const getPurchases = asyncHandler(async (req, res) => {
  const result = await listPurchases(req.query);
  return sendSuccess(res, { message: "Purchases fetched", data: result.items, pagination: result.pagination });
});

export const getPurchase = asyncHandler(async (req, res) => {
  const data = await getPurchaseById(req.params.id);
  return sendSuccess(res, { message: "Purchase fetched", data });
});

export const addPurchase = asyncHandler(async (req, res) => {
  const data = await createPurchase(req.body || {}, req.user.id);
  return sendSuccess(res, { statusCode: 201, message: "Purchase created as draft", data });
});

export const postReceivePurchase = asyncHandler(async (req, res) => {
  const data = await receivePurchase(req.params.id, req.user.id);
  return sendSuccess(res, { message: "Purchase received and stock updated", data });
});

export const postCancelPurchase = asyncHandler(async (req, res) => {
  const data = await cancelPurchase(req.params.id);
  return sendSuccess(res, { message: "Purchase cancelled", data });
});
