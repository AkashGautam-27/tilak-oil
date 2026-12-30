import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Company } from "../models/company.model.js";
import { Category } from "../models/category.model.js";
import { ApiError } from "../utils/apiError.js";
import { normalizeProductImages, deleteImage } from "./imageStorage.service.js";

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function calculateDiscount(mrp, sellingPrice) {
  const m = Number(mrp) || 0;
  const s = Number(sellingPrice) || 0;
  if (m <= 0 || s >= m) return 0;
  return Math.round(((m - s) / m) * 10000) / 100;
}

async function generateUniqueSlug(name, excludeId = null) {
  const base = slugify(name) || "product";
  let slug = base;
  let counter = 1;
  while (true) {
    const query = excludeId ? { slug, _id: { $ne: excludeId } } : { slug };
    const exists = await Product.exists(query);
    if (!exists) return slug;
    slug = `${base}-${counter}`;
    counter += 1;
  }
}

async function validateReferences(companyId, categoryId) {
  if (!mongoose.Types.ObjectId.isValid(companyId)) {
    throw new ApiError(400, "Invalid company ID", "INVALID_COMPANY_ID");
  }
  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    throw new ApiError(400, "Invalid category ID", "INVALID_CATEGORY_ID");
  }

  const [company, category] = await Promise.all([
    Company.findById(companyId),
    Category.findById(categoryId),
  ]);

  if (!company) {
    throw new ApiError(404, "Referenced company not found", "COMPANY_NOT_FOUND");
  }
  if (!category) {
    throw new ApiError(404, "Referenced category not found", "CATEGORY_NOT_FOUND");
  }

  return { company, category };
}

function normalizeVariants(variants = []) {
  if (!Array.isArray(variants)) return [];
  const seen = new Set();

  return variants.map((v) => {
    const sku = String(v.sku || "").trim().toUpperCase();
    if (!sku) {
      throw new ApiError(422, "Every variant must have a SKU", "VALIDATION_ERROR");
    }
    if (seen.has(sku)) {
      throw new ApiError(409, `Duplicate variant SKU in request: ${sku}`, "DUPLICATE_VARIANT_SKU");
    }
    seen.add(sku);

    const mrp = Number(v.mrp);
    const sellingPrice = Number(v.sellingPrice);
    if (Number.isNaN(mrp) || mrp < 0 || Number.isNaN(sellingPrice) || sellingPrice < 0) {
      throw new ApiError(422, `Invalid price values for variant ${sku}`, "VALIDATION_ERROR");
    }

    return {
      name: String(v.name || "").trim(),
      sku,
      size: Number(v.size),
      unit: v.unit || "litre",
      mrp,
      sellingPrice,
      discount: calculateDiscount(mrp, sellingPrice),
      isActive: v.isActive !== undefined ? Boolean(v.isActive) : true,
    };
  });
}

async function ensureUniqueSkus(productSku, variants = [], excludeProductId = null) {
  const baseFilter = excludeProductId ? { _id: { $ne: excludeProductId } } : {};
  const existingProduct = await Product.findOne({ ...baseFilter, sku: productSku });
  if (existingProduct) {
    throw new ApiError(409, `Product SKU already exists: ${productSku}`, "SKU_EXISTS");
  }

  if (variants.length > 0) {
    const variantSkus = variants.map((v) => v.sku);
    if (variantSkus.includes(productSku)) {
      throw new ApiError(409, `Variant SKU cannot match product SKU: ${productSku}`, "DUPLICATE_VARIANT_SKU");
    }
    const existingVariant = await Product.findOne({
      ...baseFilter,
      $or: [{ sku: { $in: variantSkus } }, { "variants.sku": { $in: variantSkus } }],
    });
    if (existingVariant) {
      throw new ApiError(409, "One or more variant SKUs already exist", "VARIANT_SKU_EXISTS");
    }
  }
}

export async function listProducts({
  page = 1,
  limit = 10,
  search = "",
  companyId = "",
  categoryId = "",
  status = "all",
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ name: regex }, { sku: regex }, { brandName: regex }, { "variants.sku": regex }];
  }
  if (companyId && mongoose.Types.ObjectId.isValid(companyId)) {
    filter.companyId = companyId;
  }
  if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
    filter.categoryId = categoryId;
  }
  if (status === "active") filter.isActive = true;
  if (status === "inactive") filter.isActive = false;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("companyId", "name logoUrl isActive")
      .populate("categoryId", "name isActive")
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit),
    Product.countDocuments(filter),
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

export async function getProductById(id) {
  const product = await Product.findById(id)
    .populate("companyId", "name logoUrl isActive")
    .populate("categoryId", "name isActive");
  if (!product) {
    throw new ApiError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }
  return product;
}

export async function createProduct(data) {
  const { company } = await validateReferences(data.companyId, data.categoryId);
  const sku = String(data.sku || "").trim().toUpperCase();
  const variants = normalizeVariants(data.variants || []);

  await ensureUniqueSkus(sku, variants);

  const mrp = Number(data.mrp);
  const sellingPrice = Number(data.sellingPrice);
  const slug = await generateUniqueSlug(data.name);

  const product = await Product.create({
    name: String(data.name || "").trim(),
    slug,
    sku,
    companyId: data.companyId,
    categoryId: data.categoryId,
    brandName: company.name,
    description: String(data.description || "").trim(),
    oilGrade: String(data.oilGrade || "").trim(),
    vehicleCompatibility: Array.isArray(data.vehicleCompatibility)
      ? data.vehicleCompatibility.map((v) => String(v).trim()).filter(Boolean)
      : [],
    images: normalizeProductImages(data.images),
    specifications: data.specifications && typeof data.specifications === "object" ? data.specifications : {},
    variants,
    mrp,
    sellingPrice,
    discount: calculateDiscount(mrp, sellingPrice),
    isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
  });

  return getProductById(product._id);
}

export async function updateProduct(id, data) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }

  const nextCompanyId = data.companyId !== undefined ? data.companyId : product.companyId;
  const nextCategoryId = data.categoryId !== undefined ? data.categoryId : product.categoryId;
  const { company } = await validateReferences(nextCompanyId, nextCategoryId);

  const nextSku = data.sku !== undefined ? String(data.sku).trim().toUpperCase() : product.sku;
  const nextVariants =
    data.variants !== undefined ? normalizeVariants(data.variants) : product.variants;

  await ensureUniqueSkus(nextSku, nextVariants, id);

  if (data.name !== undefined && String(data.name).trim() !== product.name) {
    product.name = String(data.name).trim();
    product.slug = await generateUniqueSlug(product.name, id);
  }

  product.sku = nextSku;
  product.companyId = nextCompanyId;
  product.categoryId = nextCategoryId;
  product.brandName = company.name;

  if (data.description !== undefined) product.description = String(data.description).trim();
  if (data.oilGrade !== undefined) product.oilGrade = String(data.oilGrade).trim();
  if (data.vehicleCompatibility !== undefined) {
    product.vehicleCompatibility = Array.isArray(data.vehicleCompatibility)
      ? data.vehicleCompatibility.map((v) => String(v).trim()).filter(Boolean)
      : [];
  }
  if (data.images !== undefined) {
    const prevPublicIds = new Set(
      (product.images || []).map((img) => img.publicId).filter(Boolean)
    );
    const nextImages = normalizeProductImages(data.images);
    const nextPublicIds = new Set(nextImages.map((img) => img.publicId).filter(Boolean));
    product.images = nextImages;
    for (const oldId of prevPublicIds) {
      if (!nextPublicIds.has(oldId)) {
        await deleteImage(oldId);
      }
    }
  }
  if (data.specifications !== undefined && typeof data.specifications === "object") {
    product.specifications = data.specifications;
  }
  if (data.variants !== undefined) product.variants = nextVariants;

  const nextMrp = data.mrp !== undefined ? Number(data.mrp) : product.mrp;
  const nextSelling = data.sellingPrice !== undefined ? Number(data.sellingPrice) : product.sellingPrice;
  product.mrp = nextMrp;
  product.sellingPrice = nextSelling;
  product.discount = calculateDiscount(nextMrp, nextSelling);

  if (data.isActive !== undefined) product.isActive = Boolean(data.isActive);

  await product.save();
  return getProductById(product._id);
}

export async function toggleProductStatus(id, isActive) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }
  product.isActive = typeof isActive === "boolean" ? isActive : !product.isActive;
  await product.save();
  return getProductById(product._id);
}

export async function deleteProduct(id) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, "Product not found", "PRODUCT_NOT_FOUND");
  }

  for (const modelName of ["Order", "Sale", "Purchase"]) {
    if (mongoose.models[modelName]) {
      const refCount = await mongoose.models[modelName].countDocuments({ "items.productId": id });
      if (refCount > 0) {
        throw new ApiError(
          409,
          `Cannot delete product: it is referenced by ${refCount} ${modelName.toLowerCase()} record(s). Deactivate it instead.`,
          "PRODUCT_REFERENCED"
        );
      }
    }
  }

  const publicIds = (product.images || []).map((img) => img.publicId).filter(Boolean);
  await product.deleteOne();
  await Promise.all(publicIds.map((pid) => deleteImage(pid)));
  return product;
}
