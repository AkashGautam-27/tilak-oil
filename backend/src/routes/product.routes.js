import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getProducts,
  getProduct,
  addProduct,
  editProduct,
  patchProductStatus,
  removeProduct,
} from "../controllers/product.controller.js";

const router = Router();

router.use(authenticate, authorize("owner"));

router.get("/", getProducts);
router.get("/:id", getProduct);
router.post("/", addProduct);
router.put("/:id", editProduct);
router.patch("/:id/status", patchProductStatus);
router.delete("/:id", removeProduct);

export default router;
