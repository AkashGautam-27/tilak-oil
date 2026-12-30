import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getDeliveryDashboard,
  getAssignedOrders,
  getAssignedOrderDetail,
  updateDeliveryOrderStatus,
  verifyDeliveryOtpAndComplete,
  collectCodForOrder,
} from "../services/delivery.service.js";

const router = Router();
router.use(authenticate, authorize("delivery_boy"));

router.get("/dashboard", asyncHandler(async (req, res) => {
  const data = await getDeliveryDashboard(req.user.id);
  return sendSuccess(res, { message: "Delivery dashboard fetched", data });
}));

router.get("/orders", asyncHandler(async (req, res) => {
  const data = await getAssignedOrders(req.user.id);
  return sendSuccess(res, { message: "Assigned orders fetched", data });
}));

router.get("/orders/:id", asyncHandler(async (req, res) => {
  const data = await getAssignedOrderDetail(req.params.id, req.user.id);
  return sendSuccess(res, { message: "Order fetched", data });
}));

router.patch("/orders/:id/status", asyncHandler(async (req, res) => {
  const data = await updateDeliveryOrderStatus(
    req.params.id,
    req.user.id,
    req.body?.status,
    req.body?.reason
  );
  return sendSuccess(res, { message: "Delivery status updated", data });
}));

router.post("/orders/:id/verify-otp", asyncHandler(async (req, res) => {
  const data = await verifyDeliveryOtpAndComplete(req.params.id, req.user.id, req.body?.otp);
  return sendSuccess(res, { message: "OTP verified and order delivered", data });
}));

router.post("/orders/:id/collect-cod", asyncHandler(async (req, res) => {
  const data = await collectCodForOrder(req.params.id, req.user.id, req.body?.amount);
  return sendSuccess(res, { message: "COD collected successfully", data });
}));

router.get("/profile", asyncHandler(async (req, res) => {
  return sendSuccess(res, { message: "Profile fetched", data: req.user });
}));

export default router;
