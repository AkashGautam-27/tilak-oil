import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  listSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  toggleSupplierStatus,
  deleteSupplier,
} from "../services/supplier.service.js";

function validateSupplier(body, { isUpdate = false } = {}) {
  const errors = [];
  if (!isUpdate || body?.name !== undefined) {
    if (!body?.name || String(body.name).trim().length < 2) {
      errors.push({ field: "name", message: "Supplier name must be at least 2 characters" });
    }
  }
  if (!isUpdate || body?.companyName !== undefined) {
    if (!body?.companyName || String(body.companyName).trim().length < 2) {
      errors.push({ field: "companyName", message: "Company name is required" });
    }
  }
  if (!isUpdate || body?.phone !== undefined) {
    if (!body?.phone || !/^[0-9]{10,15}$/.test(String(body.phone).trim())) {
      errors.push({ field: "phone", message: "Valid phone number (10-15 digits) is required" });
    }
  }
  if (errors.length > 0) throw new ApiError(422, "Validation failed", "VALIDATION_ERROR", errors);
}

export const getSuppliers = asyncHandler(async (req, res) => {
  const result = await listSuppliers(req.query);
  return sendSuccess(res, { message: "Suppliers fetched", data: result.items, pagination: result.pagination });
});

export const getSupplier = asyncHandler(async (req, res) => {
  const data = await getSupplierById(req.params.id);
  return sendSuccess(res, { message: "Supplier fetched", data });
});

export const addSupplier = asyncHandler(async (req, res) => {
  validateSupplier(req.body);
  const data = await createSupplier(req.body);
  return sendSuccess(res, { statusCode: 201, message: "Supplier created", data });
});

export const editSupplier = asyncHandler(async (req, res) => {
  validateSupplier(req.body, { isUpdate: true });
  const data = await updateSupplier(req.params.id, req.body);
  return sendSuccess(res, { message: "Supplier updated", data });
});

export const patchSupplierStatus = asyncHandler(async (req, res) => {
  const data = await toggleSupplierStatus(req.params.id, req.body?.isActive);
  return sendSuccess(res, { message: "Supplier status updated", data });
});

export const removeSupplier = asyncHandler(async (req, res) => {
  await deleteSupplier(req.params.id);
  return sendSuccess(res, { message: "Supplier deleted", data: null });
});
