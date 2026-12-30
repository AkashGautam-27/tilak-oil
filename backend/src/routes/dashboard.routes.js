import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  overview,
  salesAnalytics,
  inventorySummary,
  recentActivity,
} from "../controllers/dashboard.controller.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/overview", overview);
router.get("/sales-analytics", salesAnalytics);
router.get("/inventory-summary", inventorySummary);
router.get("/recent-activity", recentActivity);

export default router;
