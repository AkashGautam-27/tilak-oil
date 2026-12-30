import { Sale } from "../models/sale.model.js";
import { Order } from "../models/order.model.js";
import { Inventory } from "../models/inventory.model.js";
import { Purchase } from "../models/purchase.model.js";

function buildDateFilter(from, to) {
  if (!from && !to) return {};
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return { createdAt: range };
}

export async function getSalesReport({ from, to } = {}) {
  const dateFilter = buildDateFilter(from, to);

  const [posAgg, onlineAgg] = await Promise.all([
    Sale.aggregate([
      { $match: { saleType: "pos", paymentStatus: "Paid", ...dateFilter } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: "$grandTotal" } } },
    ]),
    Order.aggregate([
      { $match: { paymentStatus: "Paid", status: { $ne: "Cancelled" }, ...dateFilter } },
      { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: "$grandTotal" } } },
    ]),
  ]);

  const posSales = posAgg[0] || { count: 0, revenue: 0 };
  const onlineSales = onlineAgg[0] || { count: 0, revenue: 0 };

  return {
    posCount: posSales.count,
    posRevenue: Math.round(posSales.revenue * 100) / 100,
    onlineCount: onlineSales.count,
    onlineRevenue: Math.round(onlineSales.revenue * 100) / 100,
    totalRevenue: Math.round((posSales.revenue + onlineSales.revenue) * 100) / 100,
  };
}

export async function getProductsReport() {
  return Sale.aggregate([
    { $match: { paymentStatus: "Paid" } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.variantSku",
        name: { $first: "$items.name" },
        qtySold: { $sum: "$items.qty" },
        revenue: { $sum: "$items.lineTotal" },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 20 },
  ]);
}

export async function getInventoryReport() {
  return Inventory.find()
    .populate("productId", "name sku brandName sellingPrice")
    .sort({ availableQty: 1 });
}

export async function getPurchasesReport({ from, to } = {}) {
  const dateFilter = buildDateFilter(from, to);
  const agg = await Purchase.aggregate([
    { $match: { status: "received", ...dateFilter } },
    { $group: { _id: null, count: { $sum: 1 }, totalSpent: { $sum: "$grandTotal" } } },
  ]);
  return agg[0] || { count: 0, totalSpent: 0 };
}

export function salesToCsv(sales = []) {
  const header = "InvoiceNumber,Type,Customer,PaymentMethod,PaymentStatus,Subtotal,Discount,Tax,GrandTotal,Date";
  const rows = sales.map((s) =>
    [
      s.invoiceNumber,
      s.saleType,
      `"${String(s.customerSnapshot?.name || "").replace(/"/g, '""')}"`,
      s.paymentMethod,
      s.paymentStatus,
      s.subtotal,
      s.discountTotal,
      s.taxAmount,
      s.grandTotal,
      new Date(s.createdAt).toISOString(),
    ].join(",")
  );
  return [header, ...rows].join("\n");
}
