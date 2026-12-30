import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getOverview,
  getSalesAnalytics,
  getInventorySummary,
  getRecentActivity,
} from "../services/dashboard.service.js";

export const overview = asyncHandler(async (_req, res) => {
  const data = await getOverview();
  return sendSuccess(res, { message: "Dashboard overview fetched", data });
});

export const salesAnalytics = asyncHandler(async (req, res) => {
  const data = await getSalesAnalytics({ range: req.query.range });
  return sendSuccess(res, { message: "Sales analytics fetched", data });
});

export const inventorySummary = asyncHandler(async (_req, res) => {
  const data = await getInventorySummary();
  return sendSuccess(res, { message: "Inventory summary fetched", data });
});

export const recentActivity = asyncHandler(async (req, res) => {
  const data = await getRecentActivity({ limit: req.query.limit });
  return sendSuccess(res, { message: "Recent activity fetched", data });
});
