import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import {
  placeOrderFromCart,
  getMyOrders,
  listAllOrders,
  getOrderByIdForUser,
  updateOrderStatus,
} from "../services/order.service.js";
import { assignOrderToDeliveryBoy } from "../services/delivery.service.js";

const router = Router();
router.use(authenticate);

router.post(
  "/",
  authorize("customer"),
  asyncHandler(async (req, res) => {
    const data = await placeOrderFromCart({
      customerId: req.user.id,
      deliveryAddress: req.body?.deliveryAddress,
      paymentMethod: req.body?.paymentMethod || "cod",
    });
    return sendSuccess(res, { statusCode: 201, message: "Order placed successfully", data });
  })
);

router.get(
  "/my-orders",
  authorize("customer"),
  asyncHandler(async (req, res) => {
    const data = await getMyOrders(req.user.id);
    return sendSuccess(res, { message: "Customer orders fetched", data });
  })
);

router.get(
  "/",
  authorize("owner"),
  asyncHandler(async (req, res) => {
    const result = await listAllOrders(req.query);
    return sendSuccess(res, { message: "Orders fetched", data: result.items, pagination: result.pagination });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = await getOrderByIdForUser(req.params.id, req.user);
    return sendSuccess(res, { message: "Order fetched", data });
  })
);

router.patch(
  "/:id/status",
  authorize("owner"),
  asyncHandler(async (req, res) => {
    const data = await updateOrderStatus(
      req.params.id,
      req.body?.status,
      req.user.id,
      req.body?.note || ""
    );
    return sendSuccess(res, { message: "Order status updated", data });
  })
);

router.post(
  "/:id/assign-delivery",
  authorize("owner"),
  asyncHandler(async (req, res) => {
    const data = await assignOrderToDeliveryBoy(
      req.params.id,
      req.body?.deliveryBoyId,
      req.user.id
    );
    return sendSuccess(res, { message: "Delivery boy assigned", data });
  })
);

export default router;
