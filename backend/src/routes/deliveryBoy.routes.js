import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  listDeliveryBoys,
  createDeliveryBoy,
  getDeliveryBoyById,
  updateDeliveryBoy,
  toggleDeliveryBoyStatus,
} from "../services/delivery.service.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/", asyncHandler(async (_req, res) => {
  const data = await listDeliveryBoys();
  return sendSuccess(res, { message: "Delivery boys fetched", data });
}));

router.post("/", asyncHandler(async (req, res) => {
  const data = await createDeliveryBoy(req.body || {});
  return sendSuccess(res, { statusCode: 201, message: "Delivery boy created", data });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const data = await getDeliveryBoyById(req.params.id);
  return sendSuccess(res, { message: "Delivery boy fetched", data });
}));

router.put("/:id", asyncHandler(async (req, res) => {
  const data = await updateDeliveryBoy(req.params.id, req.body || {});
  return sendSuccess(res, { message: "Delivery boy updated", data });
}));

router.patch("/:id/status", asyncHandler(async (req, res) => {
  const data = await toggleDeliveryBoyStatus(req.params.id, req.body?.isActive);
  return sendSuccess(res, { message: "Delivery boy status updated", data });
}));

export default router;
