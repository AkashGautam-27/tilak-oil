import { Router } from "express";
import { Wishlist } from "../models/wishlist.model.js";
import { Product } from "../models/product.model.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

const router = Router();
router.use(authenticate, authorize("customer"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOne({ customerId: req.user.id }).populate({
      path: "productIds",
      match: { isActive: true },
      populate: { path: "companyId", select: "name" },
    });
    return sendSuccess(res, {
      message: "Wishlist fetched",
      data: wishlist?.productIds || [],
    });
  })
);

router.post(
  "/:productId",
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ _id: req.params.productId, isActive: true });
    if (!product) throw new ApiError(404, "Product not found or inactive", "PRODUCT_NOT_FOUND");

    const wishlist = await Wishlist.findOneAndUpdate(
      { customerId: req.user.id },
      { $addToSet: { productIds: product._id } },
      { upsert: true, new: true }
    );
    return sendSuccess(res, { statusCode: 201, message: "Added to wishlist", data: wishlist.productIds });
  })
);

router.delete(
  "/:productId",
  asyncHandler(async (req, res) => {
    const wishlist = await Wishlist.findOneAndUpdate(
      { customerId: req.user.id },
      { $pull: { productIds: req.params.productId } },
      { new: true }
    );
    return sendSuccess(res, { message: "Removed from wishlist", data: wishlist?.productIds || [] });
  })
);

export default router;
