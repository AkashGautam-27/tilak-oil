import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  createRazorpayOrder,
  verifyAndCapturePayment,
  processRazorpayWebhook,
} from "../services/payment.service.js";

const router = Router();

router.post(
  "/razorpay/create-order",
  authenticate,
  authorize("customer"),
  asyncHandler(async (req, res) => {
    const data = await createRazorpayOrder(req.body?.orderId, req.user.id);
    return sendSuccess(res, { message: "Razorpay order created", data });
  })
);

router.post(
  "/razorpay/verify",
  authenticate,
  authorize("customer"),
  asyncHandler(async (req, res) => {
    const data = await verifyAndCapturePayment({
      ...req.body,
      customerId: req.user.id,
    });
    return sendSuccess(res, { message: "Payment verified", data });
  })
);

router.post(
  "/razorpay/webhook",
  asyncHandler(async (req, res) => {
    const rawBody = JSON.stringify(req.body || {});
    const signature = req.headers["x-razorpay-signature"] || "";
    const data = await processRazorpayWebhook(rawBody, signature);
    return sendSuccess(res, { message: "Webhook processed", data });
  })
);

export default router;
