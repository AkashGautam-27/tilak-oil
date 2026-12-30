import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { createPosSale, listSales, getSaleById, getInvoiceData } from "../services/sales.service.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/", asyncHandler(async (req, res) => {
  const result = await listSales(req.query);
  return sendSuccess(res, { message: "Sales fetched", data: result.items, pagination: result.pagination });
}));

router.post("/pos", asyncHandler(async (req, res) => {
  const data = await createPosSale(req.body || {}, req.user.id);
  return sendSuccess(res, { statusCode: 201, message: "POS sale completed", data });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const data = await getSaleById(req.params.id);
  return sendSuccess(res, { message: "Sale fetched", data });
}));

router.get("/:id/invoice", asyncHandler(async (req, res) => {
  const data = await getInvoiceData(req.params.id);
  return sendSuccess(res, { message: "Invoice fetched", data });
}));

export default router;
