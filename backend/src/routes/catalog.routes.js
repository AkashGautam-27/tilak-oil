import mongoose from "mongoose";
import { Router } from "express";
import { Company } from "../models/company.model.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";
import { Inventory } from "../models/inventory.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const router = Router();

router.get(
  "/home",
  asyncHandler(async (_req, res) => {
    const [companies, categories, products] = await Promise.all([
      Company.find({ isActive: true }).sort({ name: 1 }).limit(12),
      Category.find({ isActive: true }).sort({ name: 1 }).limit(12),
      Product.find({ isActive: true })
        .populate("companyId", "name logoUrl isActive")
        .populate("categoryId", "name isActive")
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    return sendSuccess(res, {
      message: "Storefront home data fetched",
      data: { companies, categories, featuredProducts: products },
    });
  })
);

router.get(
  "/products",
  asyncHandler(async (req, res) => {
    const {
      page = 1,
      limit = 12,
      search = "",
      companyId = "",
      categoryId = "",
      minPrice = "",
      maxPrice = "",
      sort = "newest",
    } = req.query;

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(48, Math.max(1, Number(limit) || 12));
    const filter = { isActive: true };

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: regex }, { brandName: regex }, { oilGrade: regex }, { sku: regex }];
    }
    if (companyId && mongoose.Types.ObjectId.isValid(companyId)) filter.companyId = companyId;
    if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) filter.categoryId = categoryId;

    if (minPrice !== "" || maxPrice !== "") {
      filter.sellingPrice = {};
      if (minPrice !== "" && !Number.isNaN(Number(minPrice))) filter.sellingPrice.$gte = Number(minPrice);
      if (maxPrice !== "" && !Number.isNaN(Number(maxPrice))) filter.sellingPrice.$lte = Number(maxPrice);
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { sellingPrice: 1 },
      price_desc: { sellingPrice: -1 },
      name_asc: { name: 1 },
    };

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate("companyId", "name logoUrl isActive")
        .populate("categoryId", "name isActive")
        .sort(sortMap[sort] || sortMap.newest)
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),
      Product.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      message: "Catalog products fetched",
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
  "/products/:slug",
  asyncHandler(async (req, res) => {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
      .populate("companyId", "name logoUrl description isActive")
      .populate("categoryId", "name isActive")
      .lean();

    if (!product) {
      throw new ApiError(404, "Product not found", "PRODUCT_NOT_FOUND");
    }

    const activeVariants = (product.variants || []).filter((v) => v.isActive !== false);
    const skus = [product.sku, ...activeVariants.map((v) => v.sku)];
    const invRecords = await Inventory.find({ variantSku: { $in: skus } }).lean();
    const stockMap = Object.fromEntries(invRecords.map((r) => [r.variantSku, r.availableQty]));

    return sendSuccess(res, {
      message: "Product details fetched",
      data: {
        ...product,
        availableQty: stockMap[product.sku] ?? 0,
        variants: activeVariants.map((v) => ({
          ...v,
          availableQty: stockMap[v.sku] ?? 0,
        })),
      },
    });
  })
);

export default router;
