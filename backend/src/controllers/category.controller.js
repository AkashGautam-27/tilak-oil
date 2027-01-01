import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
  deleteCategory,
} from "../services/category.service.js";

function validateCategoryBody(body, { isUpdate = false } = {}) {
  const errors = [];
  if (!isUpdate || body?.name !== undefined) {
    if (!body?.name || String(body.name).trim().length < 2) {
      errors.push({ field: "name", message: "Category name must be at least 2 characters" });
    }
  }
  if (!isUpdate) {
    if (!body?.description || String(body.description).trim().length < 2) {
      errors.push({ field: "description", message: "Category description is required" });
    }
    if (!body?.companyId) {
      errors.push({ field: "companyId", message: "Company is required" });
    }
    if (!body?.imageUrl || !String(body.imageUrl).trim()) {
      errors.push({ field: "imageUrl", message: "Category image is required" });
    }
  }
  if (errors.length > 0) {
    throw new ApiError(422, "Validation failed", "VALIDATION_ERROR", errors);
  }
}

export const getCategories = asyncHandler(async (req, res) => {
  const result = await listCategories(req.query);
  return sendSuccess(res, {
    message: "Categories fetched successfully",
    data: result.items,
    pagination: result.pagination,
  });
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.params.id);
  return sendSuccess(res, {
    message: "Category fetched successfully",
    data: category,
  });
});

export const addCategory = asyncHandler(async (req, res) => {
  validateCategoryBody(req.body);
  const category = await createCategory(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Category created successfully",
    data: category,
  });
});

export const editCategory = asyncHandler(async (req, res) => {
  validateCategoryBody(req.body, { isUpdate: true });
  const category = await updateCategory(req.params.id, req.body);
  return sendSuccess(res, {
    message: "Category updated successfully",
    data: category,
  });
});

export const patchCategoryStatus = asyncHandler(async (req, res) => {
  const category = await toggleCategoryStatus(req.params.id, req.body?.isActive);
  return sendSuccess(res, {
    message: "Category status updated successfully",
    data: category,
  });
});

export const removeCategory = asyncHandler(async (req, res) => {
  await deleteCategory(req.params.id);
  return sendSuccess(res, {
    message: "Category deleted successfully",
    data: null,
  });
});
