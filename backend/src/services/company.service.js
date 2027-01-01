import mongoose from "mongoose";
import { Company } from "../models/company.model.js";
import { ApiError } from "../utils/apiError.js";
import { deleteImage } from "./imageStorage.service.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeCompany(doc) {
  return {
    _id: doc._id,
    name: doc.name,
    logoUrl: doc.logoUrl,
    isActive: doc.isActive,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function listCompanies({ page = 1, limit = 10, search = "", status = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    filter.name = new RegExp(escapeRegex(String(search).trim()), "i");
  }

  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Company.find(filter)
      .select("_id name logoUrl isActive createdAt updatedAt")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Company.countDocuments(filter),
  ]);

  return {
    items: items.map(serializeCompany),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getCompanyById(id) {
  const company = await Company.findById(id).select("_id name logoUrl isActive createdAt updatedAt");
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }
  return serializeCompany(company);
}

export async function createCompany(data) {
  const name = String(data.name || "").trim();
  const logoUrl = String(data.logoUrl || "").trim();
  const logoPublicId = String(data.logoPublicId || "").trim();

  const existing = await Company.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, "i") });
  if (existing) {
    throw new ApiError(409, "A company with this name already exists", "COMPANY_EXISTS");
  }

  const company = await Company.create({
    name,
    logoUrl,
    logoPublicId,
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });

  return serializeCompany(company);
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

  if (data.logoUrl !== undefined && String(data.logoUrl).trim()) {
    const nextLogoUrl = String(data.logoUrl).trim();
    const nextPublicId = String(data.logoPublicId || "").trim();
    const oldPublicId = company.logoPublicId;

    company.logoUrl = nextLogoUrl;
    company.logoPublicId = nextPublicId;

    if (oldPublicId && oldPublicId !== nextPublicId) {
      await deleteImage(oldPublicId);
    }
  }

  if (data.isActive !== undefined) {
    company.isActive = Boolean(data.isActive);
  }

  await company.save();
  return serializeCompany(company);
}

export async function toggleCompanyStatus(id, isActive) {
  const company = await Company.findById(id);
  if (!company) {
    throw new ApiError(404, "Company not found", "COMPANY_NOT_FOUND");
  }
  company.isActive = typeof isActive === "boolean" ? isActive : !company.isActive;
  await company.save();
  return serializeCompany(company);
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

  const oldPublicId = company.logoPublicId;
  await company.deleteOne();
  if (oldPublicId) {
    await deleteImage(oldPublicId);
  }
  return serializeCompany(company);
}
