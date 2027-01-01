import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  listCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  toggleCompanyStatus,
  deleteCompany,
} from "../services/company.service.js";

function validateCompanyBody(body, { isUpdate = false } = {}) {
  const errors = [];
  if (!isUpdate || body?.name !== undefined) {
    if (!body?.name || String(body.name).trim().length < 2) {
      errors.push({ field: "name", message: "Company name must be at least 2 characters" });
    }
  }
  if (!isUpdate) {
    if (!body?.logoUrl || !String(body.logoUrl).trim()) {
      errors.push({ field: "logoUrl", message: "Company logo image is required" });
    }
  }
  if (errors.length > 0) {
    throw new ApiError(422, "Validation failed", "VALIDATION_ERROR", errors);
  }
}

export const getCompanies = asyncHandler(async (req, res) => {
  const result = await listCompanies(req.query);
  return sendSuccess(res, {
    message: "Companies fetched successfully",
    data: result.items,
    pagination: result.pagination,
  });
});

export const getCompany = asyncHandler(async (req, res) => {
  const company = await getCompanyById(req.params.id);
  return sendSuccess(res, {
    message: "Company fetched successfully",
    data: company,
  });
});

export const addCompany = asyncHandler(async (req, res) => {
  validateCompanyBody(req.body);
  const company = await createCompany(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: "Company created successfully",
    data: company,
  });
});

export const editCompany = asyncHandler(async (req, res) => {
  validateCompanyBody(req.body, { isUpdate: true });
  const company = await updateCompany(req.params.id, req.body);
  return sendSuccess(res, {
    message: "Company updated successfully",
    data: company,
  });
});

export const patchCompanyStatus = asyncHandler(async (req, res) => {
  const company = await toggleCompanyStatus(req.params.id, req.body?.isActive);
  return sendSuccess(res, {
    message: "Company status updated successfully",
    data: company,
  });
});

export const removeCompany = asyncHandler(async (req, res) => {
  await deleteCompany(req.params.id);
  return sendSuccess(res, {
    message: "Company deleted successfully",
    data: null,
  });
});
