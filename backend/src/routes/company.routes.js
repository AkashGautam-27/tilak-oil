import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import {
  getCompanies,
  getCompany,
  addCompany,
  editCompany,
  patchCompanyStatus,
  removeCompany,
} from "../controllers/company.controller.js";

const router = Router();

router.use(authenticate, authorize("owner"));

router.get("/", getCompanies);
router.get("/:id", getCompany);
router.post("/", addCompany);
router.put("/:id", editCompany);
router.patch("/:id/status", patchCompanyStatus);
router.delete("/:id", removeCompany);

export default router;
