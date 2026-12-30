import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  toggleProductStatus,
  deleteProduct,
} from "../services/product.service.js";

function validateProductBody(body, { isUpdate = false } = {}) {
  const errors = [];
  if (!isUpdate || body?.name !== undefined) {
    if (!body?.name || String(body.name).trim().length < 2) {
      errors.push({ field: "name", message: "Product name must be at least 2 characters" });
    }
  }
  if (!isUpdate || body?.sku !== undefined) {
    if (!body?.sku || String(body.sku).trim().length < 2) {
      errors.push({ field: "sku", message: "Product SKU is required" });
    }
  }
  if (!isUpdate) {
    if (!body?.companyId) errors.push({ field: "companyId", message: "Company is required" });
    if (!body?.categoryId) errors.push({ field: "categoryId", message: "Category is required" });
  }
  if (!isUpdate || body?.mrp !== undefined) {
    const mrp = Number(body?.mrp);
    if (Number.isNaN(mrp) || mrp < 0) {
      errors.push({ field: "mrp", message: "Valid MRP is required" });
    }
  }
  if (!isUpdate || body?.sellingPrice !== undefined) {
    const sp = Number(body?.sellingPrice);
    if (Number.isNaN(sp) || sp < 0) {
      errors.push({ field: "sellingPrice", message: "Valid selling price is required" });
    }
  }

  if (errors.length > 0) {
    throw new ApiError(422, "Validation failed", "VALIDATION_ERROR", errors);
  }
}

export const getProducts = asyncHandler(async (req, res) => {
  const result = await listProducts(req.query);
  return sendSuccess(res, {
    message: "Products fetched successfully",
    data: result.items,
    pagination: result.pagination,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await getProductById(req.params.id);
  return sendSuccess(res, {
    message: "Product fetched successfully",
    data: product,
  });
});

export const addProduct = asyncHandler(async (req, res) => {
  validateProductBody(req.body);
  const product = await createProduct(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Product created successfully",
    data: product,
  });
});

export const editProduct = asyncHandler(async (req, res) => {
  validateProductBody(req.body, { isUpdate: true });
  const product = await updateProduct(req.params.id, req.body);
  return sendSuccess(res, {
    message: "Product updated successfully",
    data: product,
  });
});

export const patchProductStatus = asyncHandler(async (req, res) => {
  const product = await toggleProductStatus(req.params.id, req.body?.isActive);
  return sendSuccess(res, {
    message: "Product status updated successfully",
    data: product,
  });
});

export const removeProduct = asyncHandler(async (req, res) => {
  await deleteProduct(req.params.id);
  return sendSuccess(res, {
    message: "Product deleted successfully",
    data: null,
  });
});
