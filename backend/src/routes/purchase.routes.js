import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getPurchases,
  getPurchase,
  addPurchase,
  postReceivePurchase,
  postCancelPurchase,
} from "../controllers/purchase.controller.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/", getPurchases);
router.get("/:id", getPurchase);
router.post("/", addPurchase);
router.post("/:id/receive", postReceivePurchase);
router.post("/:id/cancel", postCancelPurchase);

export default router;
