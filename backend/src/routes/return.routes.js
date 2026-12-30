import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  getEligibleOrdersForReturn,
  createReturnRequest,
  listMyReturns,
  listAllReturns,
  getReturnByIdForUser,
  approveReturn,
  rejectReturn,
  receiveReturnItems,
  updateRefundStatus,
} from "../services/return.service.js";

const router = Router();
router.use(authenticate);

router.get("/eligible-orders", authorize("customer"), asyncHandler(async (req, res) => {
  const data = await getEligibleOrdersForReturn(req.user.id);
  return sendSuccess(res, { message: "Eligible orders fetched", data });
}));

router.get("/my-returns", authorize("customer"), asyncHandler(async (req, res) => {
  const data = await listMyReturns(req.user.id);
  return sendSuccess(res, { message: "Customer returns fetched", data });
}));

router.post("/", authorize("customer"), asyncHandler(async (req, res) => {
  const data = await createReturnRequest(req.body || {}, req.user.id);
  return sendSuccess(res, { statusCode: 201, message: "Return request submitted", data });
}));

router.get("/", authorize("owner"), asyncHandler(async (req, res) => {
  const data = await listAllReturns(req.query);
  return sendSuccess(res, { message: "Returns fetched", data });
}));

router.get("/:id", asyncHandler(async (req, res) => {
  const data = await getReturnByIdForUser(req.params.id, req.user);
  return sendSuccess(res, { message: "Return request fetched", data });
}));

router.patch("/:id/approve", authorize("owner"), asyncHandler(async (req, res) => {
  const data = await approveReturn(req.params.id, req.user.id);
  return sendSuccess(res, { message: "Return approved", data });
}));

router.patch("/:id/reject", authorize("owner"), asyncHandler(async (req, res) => {
  const data = await rejectReturn(req.params.id, req.user.id, req.body?.rejectionReason);
  return sendSuccess(res, { message: "Return rejected", data });
}));

router.patch("/:id/receive-items", authorize("owner"), asyncHandler(async (req, res) => {
  const data = await receiveReturnItems(req.params.id, req.user.id);
  return sendSuccess(res, { message: "Returned items received & restocked", data });
}));

router.patch("/:id/refund-status", authorize("owner"), asyncHandler(async (req, res) => {
  const data = await updateRefundStatus(req.params.id, req.user.id, req.body?.refundStatus);
  return sendSuccess(res, { message: "Refund status updated", data });
}));

export default router;
