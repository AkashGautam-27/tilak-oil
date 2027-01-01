import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import { Company } from "../models/company.model.js";
import { ApiError } from "../utils/apiError.js";
import { deleteImage } from "./imageStorage.service.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function validateActiveCompany(companyId) {
  if (!companyId || !mongoose.Types.ObjectId.isValid(companyId)) {
    throw new ApiError(422, "A valid company must be selected", "INVALID_COMPANY_ID");
  }
  const company = await Company.findById(companyId);
  if (!company) {
    throw new ApiError(404, "Selected company not found", "COMPANY_NOT_FOUND");
  }
  if (!company.isActive) {
    throw new ApiError(409, "Selected company is inactive. Please select an active company.", "COMPANY_INACTIVE");
  }
  return company;
}

export async function listCategories({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
  companyId = "",
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ name: regex }, { description: regex }];
  }
  if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
    filter.companyId = companyId;
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Category.find(filter)
      .populate("companyId", "name logoUrl isActive")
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
  const category = await Category.findById(id).populate("companyId", "name logoUrl isActive");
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

  await validateActiveCompany(data.companyId);

  const category = await Category.create({
    name,
    description: String(data.description || "").trim(),
    imageUrl: String(data.imageUrl || "").trim(),
    imagePublicId: String(data.imagePublicId || "").trim(),
    companyId: data.companyId,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });

  return getCategoryById(category._id);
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

  if (data.companyId !== undefined) {
    await validateActiveCompany(data.companyId);
    category.companyId = data.companyId;
  }

  if (data.description !== undefined) category.description = String(data.description).trim();

  if (data.imageUrl !== undefined && String(data.imageUrl).trim()) {
    const nextUrl = String(data.imageUrl).trim();
    const nextPublicId = String(data.imagePublicId || "").trim();
    const oldPublicId = category.imagePublicId;
    category.imageUrl = nextUrl;
    category.imagePublicId = nextPublicId;
    if (oldPublicId && oldPublicId !== nextPublicId) {
      await deleteImage(oldPublicId);
    }
  }

  if (data.isActive !== undefined) category.isActive = Boolean(data.isActive);

  await category.save();
  return getCategoryById(category._id);
}

export async function toggleCategoryStatus(id, isActive) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found", "CATEGORY_NOT_FOUND");
  }
  category.isActive = typeof isActive === "boolean" ? isActive : !category.isActive;
  await category.save();
  return getCategoryById(category._id);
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

  const oldPublicId = category.imagePublicId;
  await category.deleteOne();
  if (oldPublicId) {
    await deleteImage(oldPublicId);
  }
  return category;
}
