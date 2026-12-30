import { Supplier } from "../models/supplier.model.js";
import { Purchase } from "../models/purchase.model.js";
import { ApiError } from "../utils/apiError.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listSuppliers({ page = 1, limit = 10, search = "", status = "all" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ name: regex }, { companyName: regex }, { phone: regex }, { email: regex }];
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Supplier.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Supplier.countDocuments(filter),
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

export async function getSupplierById(id) {
  const supplier = await Supplier.findById(id);
  if (!supplier) throw new ApiError(404, "Supplier not found", "SUPPLIER_NOT_FOUND");
  return supplier;
}

export async function createSupplier(data) {
  const phone = String(data.phone || "").trim();
  const companyName = String(data.companyName || "").trim();
  const duplicate = await Supplier.findOne({
    phone,
    companyName: new RegExp(`^${escapeRegex(companyName)}$`, "i"),
  });
  if (duplicate) {
    throw new ApiError(409, "A supplier with this phone and company name already exists", "SUPPLIER_EXISTS");
  }

  return Supplier.create({
    name: String(data.name || "").trim(),
    companyName,
    email: String(data.email || "").trim().toLowerCase(),
    phone,
    address: String(data.address || "").trim(),
    gstNumber: String(data.gstNumber || "").trim().toUpperCase(),
    notes: String(data.notes || "").trim(),
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });
}

export async function updateSupplier(id, data) {
  const supplier = await Supplier.findById(id);
  if (!supplier) throw new ApiError(404, "Supplier not found", "SUPPLIER_NOT_FOUND");

  if (data.name !== undefined) supplier.name = String(data.name).trim();
  if (data.companyName !== undefined) supplier.companyName = String(data.companyName).trim();
  if (data.email !== undefined) supplier.email = String(data.email).trim().toLowerCase();
  if (data.phone !== undefined) supplier.phone = String(data.phone).trim();
  if (data.address !== undefined) supplier.address = String(data.address).trim();
  if (data.gstNumber !== undefined) supplier.gstNumber = String(data.gstNumber).trim().toUpperCase();
  if (data.notes !== undefined) supplier.notes = String(data.notes).trim();
  if (data.isActive !== undefined) supplier.isActive = Boolean(data.isActive);

  await supplier.save();
  return supplier;
}

export async function toggleSupplierStatus(id, isActive) {
  const supplier = await Supplier.findById(id);
  if (!supplier) throw new ApiError(404, "Supplier not found", "SUPPLIER_NOT_FOUND");
  supplier.isActive = typeof isActive === "boolean" ? isActive : !supplier.isActive;
  await supplier.save();
  return supplier;
}

export async function deleteSupplier(id) {
  const supplier = await Supplier.findById(id);
  if (!supplier) throw new ApiError(404, "Supplier not found", "SUPPLIER_NOT_FOUND");

  const refCount = await Purchase.countDocuments({ supplierId: id });
  if (refCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete supplier: referenced by ${refCount} purchase record(s). Deactivate instead.`,
      "SUPPLIER_REFERENCED"
    );
  }

  await supplier.deleteOne();
  return supplier;
}
