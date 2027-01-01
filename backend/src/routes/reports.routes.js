import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { Sale } from "../models/sale.model.js";
import {
  getSalesReport,
  getProductsReport,
  getInventoryReport,
  getPurchasesReport,
  salesToCsv,
} from "../services/reports.service.js";
import { generateSalesReportPdf } from "../services/pdf.service.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/sales", asyncHandler(async (req, res) => {
  const data = await getSalesReport(req.query);
  return sendSuccess(res, { message: "Sales report fetched", data });
}));

router.get("/products", asyncHandler(async (_req, res) => {
  const data = await getProductsReport();
  return sendSuccess(res, { message: "Products report fetched", data });
}));

router.get("/inventory", asyncHandler(async (_req, res) => {
  const data = await getInventoryReport();
  return sendSuccess(res, { message: "Inventory report fetched", data });
}));

router.get("/purchases", asyncHandler(async (req, res) => {
  const data = await getPurchasesReport(req.query);
  return sendSuccess(res, { message: "Purchases report fetched", data });
}));

router.get("/export", asyncHandler(async (_req, res) => {
  const sales = await Sale.find().sort({ createdAt: -1 }).limit(1000);
  const csv = salesToCsv(sales);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="tilak-oil-sales.csv"');
  return res.status(200).send(csv);
}));

router.get("/export-pdf", asyncHandler(async (req, res) => {
  const [salesReport, purchasesReport, sales] = await Promise.all([
    getSalesReport(req.query),
    getPurchasesReport(req.query),
    Sale.find().sort({ createdAt: -1 }).limit(100),
  ]);
  const pdfBuffer = await generateSalesReportPdf({ salesReport, purchasesReport, sales });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="tilak-oil-sales-report.pdf"');
  return res.status(200).send(pdfBuffer);
}));

export default router;
