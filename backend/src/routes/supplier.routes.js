import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getSuppliers,
  getSupplier,
  addSupplier,
  editSupplier,
  patchSupplierStatus,
  removeSupplier,
} from "../controllers/supplier.controller.js";

const router = Router();
router.use(authenticate, authorize("owner"));

router.get("/", getSuppliers);
router.get("/:id", getSupplier);
router.post("/", addSupplier);
router.put("/:id", editSupplier);
router.patch("/:id/status", patchSupplierStatus);
router.delete("/:id", removeSupplier);

export default router;
