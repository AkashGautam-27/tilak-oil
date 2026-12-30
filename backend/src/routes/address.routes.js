import { Router } from "express";
import { Address } from "../models/address.model.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();
router.use(authenticate, authorize("customer"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const data = await Address.find({ userId: req.user.id }).sort({ isDefault: -1, createdAt: -1 });
    return sendSuccess(res, { message: "Addresses fetched", data });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { label, name, phone, street, city, state, pinCode, isDefault } = req.body || {};
    if (!name || !phone || !street || !city || !state || !pinCode) {
      throw new ApiError(422, "All address fields are required", "VALIDATION_ERROR");
    }
    if (isDefault) {
      await Address.updateMany({ userId: req.user.id }, { $set: { isDefault: false } });
    }
    const address = await Address.create({
      userId: req.user.id,
      label: label || "Home",
      name,
      phone,
      street,
      city,
      state,
      pinCode,
      isDefault: Boolean(isDefault),
    });
    return sendSuccess(res, { statusCode: 201, message: "Address saved", data: address });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) throw new ApiError(404, "Address not found", "ADDRESS_NOT_FOUND");
    return sendSuccess(res, { message: "Address deleted", data: null });
  })
);

export default router;
