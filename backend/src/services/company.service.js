import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listCompanies({ page = 1, limit = 10, search = "", status = "all" } = {}) {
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
    Company.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Company.countDocuments(filter),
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

export async function getCompanyById(id) {
  const company = await Company.findById(id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }
  return company;
}

export async function createCompany(data) {
  const name = String(data.name || "").trim();
  const existing = await Company.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });
  if (existing) {
    throw new ApiError(409, "A company with this name already exists", "COMPANY_EXISTS");
  }

  return Company.create({
    name,
    logoUrl: String(data.logoUrl || "").trim(),
    description: String(data.description || "").trim(),
    contactInfo: String(data.contactInfo || "").trim(),
    website: String(data.website || "").trim(),
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });
}

export async function updateCompany(id, data) {
  const company = await Company.findById(id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  if (data.name !== undefined) {
    const name = String(data.name).trim();
    const duplicate = await Company.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(name)}$`, "i"),
    });
    if (duplicate) {
      throw new ApiError(409, "A company with this name already exists", "COMPANY_EXISTS");
    }
    company.name = name;
  }

  if (data.logoUrl !== undefined) company.logoUrl = String(data.logoUrl).trim();
  if (data.description !== undefined) company.description = String(data.description).trim();
  if (data.contactInfo !== undefined) company.contactInfo = String(data.contactInfo).trim();
  if (data.website !== undefined) company.website = String(data.website).trim();
  if (data.isActive !== undefined) company.isActive = Boolean(data.isActive);

  await company.save();
  return company;
}

export async function toggleCompanyStatus(id, isActive) {
  const company = await Company.findById(id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }
  company.isActive = typeof isActive === "boolean" ? isActive : !company.isActive;
  await company.save();
  return company;
}

export async function deleteCompany(id) {
  const company = await Company.findById(id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }

  if (mongoose.models.Product) {
    const refCount = await mongoose.models.Product.countDocuments({ companyId: id });
    if (refCount > 0) {
      throw new ApiError(
        409,
        `Cannot delete company: it is referenced by ${refCount} existing product(s). Deactivate it instead.`,
        "COMPANY_REFERENCED"
      );
    }
  }

  await company.deleteOne();
  return company;
}
