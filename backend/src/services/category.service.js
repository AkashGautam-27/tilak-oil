import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listCategories({ page = 1, limit = 10, search = "", status = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ name: regex }, { description: regex }];
  }

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Category.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Category.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getCategoryById(id) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found", "CATEGORY_NOT_FOUND");
  }
  return category;
}

export async function createCategory(data) {
  const name = String(data.name || "").trim();
  const existing = await Category.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });
  if (existing) {
    throw new ApiError(409, "A category with this name already exists", "CATEGORY_EXISTS");
  }

  return Category.create({
    name,
    imageUrl: String(data.imageUrl || "").trim(),
    description: String(data.description || "").trim(),
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });
}

export async function updateCategory(id, data) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found", "CATEGORY_NOT_FOUND");
  }

  if (data.name !== undefined) {
    const name = String(data.name).trim();
    const duplicate = await Category.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    });
    if (duplicate) {
      throw new ApiError(409, "A category with this name already exists", "CATEGORY_EXISTS");
    }
    category.name = name;
  }

  if (data.imageUrl !== undefined) category.imageUrl = String(data.imageUrl).trim();
  if (data.description !== undefined) category.description = String(data.description).trim();
  if (data.isActive !== undefined) category.isActive = Boolean(data.isActive);

  await category.save();
  return category;
}

export async function toggleCategoryStatus(id, isActive) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found", "CATEGORY_NOT_FOUND");
  }
  category.isActive = typeof isActive === "boolean" ? isActive : !category.isActive;
  await category.save();
  return category;
}

export async function deleteCategory(id) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found", "CATEGORY_NOT_FOUND");
  }

  if (mongoose.models.Product) {
    const refCount = await mongoose.models.Product.countDocuments({ categoryId: id });
    if (refCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete category: it is referenced by ${refCount} existing product(s). Deactivate it instead.`,
        "CATEGORY_REFERENCED"
      );
    }
  }

  await category.deleteOne();
  return category;
}
