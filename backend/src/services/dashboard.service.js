import mongoose from "mongoose";
import { User, USER_ROLES } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";
import { Supplier } from "../models/supplier.model.js";
import { Inventory } from "../models/inventory.model.js";
import { InventoryMovement } from "../models/inventoryMovement.model.js";
import { Purchase } from "../models/purchase.model.js";
import { Order } from "../models/order.model.js";

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export async function getOverview() {
  const [
    totalCustomers,
    totalCompanies,
    totalCategories,
    totalProducts,
    activeProducts,
    totalSuppliers,
    activeSuppliers,
    pendingPurchases,
    inventoryAgg,
  ] = await Promise.all([
    User.countDocuments({ role: USER_ROLES.CUSTOMER }),
    Company.countDocuments(),
    Category.countDocuments(),
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Supplier.countDocuments(),
    Supplier.countDocuments({ isActive: true }),
    Purchase.countDocuments({ status: "draft" }),
    Inventory.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "productId",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          totalUnits: { $sum: "$availableQty" },
          lowStockCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$availableQty", 0] },
                    { $lte: ["$availableQty", "$reorderLevel"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          outOfStockCount: {
            $sum: { $cond: [{ $eq: ["$availableQty", 0] }, 1, 0] },
          },
          estimatedSellingValue: {
            $sum: {
              $multiply: [
                "$availableQty",
                { $ifNull: ["$product.sellingPrice", 0] },
              ],
            },
          },
        },
      },
    ]),
  ]);

  const inv = inventoryAgg[0] || {
    totalItems: 0,
    totalUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    estimatedSellingValue: 0,
  };

  const today = startOfToday();
  const [totalOrders, todayOrders, revenueAgg, todayRevenueAgg] = await Promise.all([
    Order.countDocuments({ status: { $ne: "Cancelled" } }),
    Order.countDocuments({ status: { $ne: "Cancelled" }, createdAt: { $gte: today } }),
    Order.aggregate([
      { $match: { paymentStatus: "Paid", status: { $ne: "Cancelled" } } },
      { $group: { _id: null, total: { $sum: "$grandTotal" } } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: "Paid", status: { $ne: "Cancelled" }, createdAt: { $gte: today } } },
      { $group: { _id: null, total: { $sum: "$grandTotal" } } },
    ]),
  ]);

  return {
    salesModuleAvailable: true,
    totalRevenue: Math.round((revenueAgg[0]?.total || 0) * 100) / 100,
    todayRevenue: Math.round((todayRevenueAgg[0]?.total || 0) * 100) / 100,
    totalOrders,
    todayOrders,
    totalCustomers,
    totalCompanies,
    totalCategories,
    totalProducts,
    activeProducts,
    totalSuppliers,
    activeSuppliers,
    pendingPurchases,
    inventoryItems: inv.totalItems,
    inventoryUnits: inv.totalUnits,
    lowStockCount: inv.lowStockCount,
    outOfStockCount: inv.outOfStockCount,
    estimatedInventoryValue: Math.round(inv.estimatedSellingValue * 100) / 100,
    generatedAt: new Date().toISOString(),
  };
}

export async function getSalesAnalytics({ range = "monthly" } = {}) {
  const safeRange = ["daily", "weekly", "monthly"].includes(range) ? range : "monthly";
  const hasSalesModule = Boolean(mongoose.models.Sale || mongoose.models.Order);

  if (!hasSalesModule) {
    return {
      available: false,
      range: safeRange,
      series: [],
      bestSelling: [],
      message:
        "Sales and Order modules are not implemented yet. Revenue is intentionally not calculated from purchases or inventory.",
    };
  }

  return {
    available: true,
    range: safeRange,
    series: [],
    bestSelling: [],
  };
}

export async function getInventorySummary() {
  const [summaryAgg, restockItems, recentMovements] = await Promise.all([
    Inventory.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "productId",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: null,
          totalItems: { $sum: 1 },
          totalUnits: { $sum: "$availableQty" },
          lowStockCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ["$availableQty", 0] },
                    { $lte: ["$availableQty", "$reorderLevel"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
          outOfStockCount: {
            $sum: { $cond: [{ $eq: ["$availableQty", 0] }, 1, 0] },
          },
          estimatedSellingValue: {
            $sum: {
              $multiply: [
                "$availableQty",
                { $ifNull: ["$product.sellingPrice", 0] },
              ],
            },
          },
        },
      },
    ]),
    Inventory.find({ $expr: { $lte: ["$availableQty", "$reorderLevel"] } })
      .populate("productId", "name sku brandName")
      .sort({ availableQty: 1 })
      .limit(10),
    InventoryMovement.find()
      .populate("productId", "name sku")
      .populate("performedBy", "name")
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  const s = summaryAgg[0] || {
    totalItems: 0,
    totalUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    estimatedSellingValue: 0,
  };

  return {
    totalItems: s.totalItems,
    totalUnits: s.totalUnits,
    lowStockCount: s.lowStockCount,
    outOfStockCount: s.outOfStockCount,
    estimatedSellingValue: Math.round(s.estimatedSellingValue * 100) / 100,
    restockItems,
    recentMovements,
  };
}

export async function getRecentActivity({ limit = 12 } = {}) {
  const perSource = Math.min(10, Math.max(3, Number(limit) || 5));

  const [purchases, movements, suppliers, products] = await Promise.all([
    Purchase.find()
      .populate("supplierId", "companyName name")
      .sort({ createdAt: -1 })
      .limit(perSource),
    InventoryMovement.find()
      .populate("productId", "name")
      .sort({ createdAt: -1 })
      .limit(perSource),
    Supplier.find().sort({ createdAt: -1 }).limit(perSource),
    Product.find().sort({ createdAt: -1 }).limit(perSource),
  ]);

  const activities = [
    ...purchases.map((p) => ({
      id: `purchase-${p._id}`,
      type: "purchase",
      title: `Purchase ${p.invoiceNumber} (${p.status})`,
      detail: `${p.supplierId?.companyName || p.supplierId?.name || "Supplier"} • ₹${p.grandTotal.toLocaleString("en-IN")}`,
      timestamp: p.createdAt,
    })),
    ...movements.map((m) => ({
      id: `movement-${m._id}`,
      type: "inventory",
      title: `Stock ${m.type.toUpperCase()}: ${m.variantSku}`,
      detail: `${m.qtyChange > 0 ? `+${m.qtyChange}` : m.qtyChange} (${m.prevQty} → ${m.newQty})`,
      timestamp: m.createdAt,
    })),
    ...suppliers.map((s) => ({
      id: `supplier-${s._id}`,
      type: "supplier",
      title: `New supplier: ${s.companyName}`,
      detail: `${s.name} • ${s.phone}`,
      timestamp: s.createdAt,
    })),
    ...products.map((pr) => ({
      id: `product-${pr._id}`,
      type: "product",
      title: `Product added: ${pr.name}`,
      detail: `SKU: ${pr.sku} • ₹${pr.sellingPrice.toLocaleString("en-IN")}`,
      timestamp: pr.createdAt,
    })),
  ];

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, Math.min(30, Math.max(1, Number(limit) || 12)));
}
