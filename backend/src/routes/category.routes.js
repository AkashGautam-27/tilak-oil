import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getCategories,
  getCategory,
  addCategory,
  editCategory,
  patchCategoryStatus,
  removeCategory,
} from "../controllers/category.controller.js";

const router = Router();

router.use(authenticate, authorize("owner"));

router.get("/", getCategories);
router.get("/:id", getCategory);
router.post("/", addCategory);
router.put("/:id", editCategory);
router.patch("/:id/status", patchCategoryStatus);
router.delete("/:id", removeCategory);

export default router;
