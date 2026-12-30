import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import { uploadSingleImage, uploadMultipleImages } from "../middleware/upload.middleware.js";
import {
  uploadImage,
  uploadImages,
  removeImage,
  putReplaceImage,
} from "../controllers/upload.controller.js";

const router = Router();

router.use(authenticate, authorize("owner"));

router.post("/image", uploadSingleImage, uploadImage);
router.post("/images", uploadMultipleImages, uploadImages);
router.put("/image", uploadSingleImage, putReplaceImage);
router.delete("/image", removeImage);

export default router;
