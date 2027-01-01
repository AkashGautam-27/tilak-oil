import { Router } from "express";
import { User, USER_ROLES } from "../models/user.model.js";
import { Order } from "../models/order.model.js";
import { Address } from "../models/address.model.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const router = Router();
router.use(authenticate, authorize("owner"));

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 15, search = "", status = "all" } = req.query;
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 15));

    const filter = { role: USER_ROLES.CUSTOMER };
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    const [customers, total] = await Promise.all([
      User.find(filter)
        .select("_id name email phone authProvider isActive createdAt")
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const customerIds = customers.map((c) => c._id);
    const orderStats = await Order.aggregate([
      { $match: { customerId: { $in: customerIds }, status: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: "$customerId",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$grandTotal" },
        },
      },
    ]);
    const statsMap = Object.fromEntries(orderStats.map((s) => [s._id.toString(), s]));

    const items = customers.map((c) => ({
      ...c,
      orderCount: statsMap[c._id.toString()]?.orderCount || 0,
      totalSpent: Math.round((statsMap[c._id.toString()]?.totalSpent || 0) * 100) / 100,
    }));

    return sendSuccess(res, {
      message: "Customers fetched successfully",
      data: items,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const customer = await User.findOne({ _id: req.params.id, role: USER_ROLES.CUSTOMER }).select(
      "_id name email phone authProvider isActive createdAt"
    );
    if (!customer) throw new ApiError(404, "Customer not found", "CUSTOMER_NOT_FOUND");

    const [addresses, orders] = await Promise.all([
      Address.find({ userId: customer._id }).sort({ isDefault: -1, createdAt: -1 }),
      Order.find({ customerId: customer._id }).sort({ createdAt: -1 }).limit(20),
    ]);

    return sendSuccess(res, {
      message: "Customer details fetched",
      data: { customer, addresses, orders },
    });
  })
);

router.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const customer = await User.findOne({ _id: req.params.id, role: USER_ROLES.CUSTOMER });
    if (!customer) throw new ApiError(404, "Customer not found", "CUSTOMER_NOT_FOUND");

    customer.isActive =
      typeof req.body?.isActive === "boolean" ? req.body.isActive : !customer.isActive;
    await customer.save();

    return sendSuccess(res, {
      message: "Customer status updated",
      data: {
        _id: customer._id,
        name: customer.name,
        email: customer.email,
        isActive: customer.isActive,
      },
    });
  })
);

export default router;
