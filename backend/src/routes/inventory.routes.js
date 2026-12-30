import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getInventory,
  getLowStock,
  getMovements,
  postAdjustStock,
} from "../controllers/inventory.controller.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/", getInventory);
router.get("/low-stock", getLowStock);
router.get("/movements", getMovements);
router.post("/adjust", postAdjustStock);

export default router;
