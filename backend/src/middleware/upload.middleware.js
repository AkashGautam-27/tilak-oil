import multer from "multer";
import { ApiError } from "../utils/apiError.js";

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        "Invalid file type. Only JPEG, PNG, and WEBP images are allowed.",
        "INVALID_FILE_TYPE"
      )
    );
  }
  return cb(null, true);
}

const uploader = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter,
});

function handleMulterError(err, next) {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return next(
      new ApiError(400, "File size exceeds the maximum limit of 5 MB.", "FILE_TOO_LARGE")
    );
  }
  if (err) return next(err);
  return next();
}

export function uploadSingleImage(req, res, next) {
  uploader.single("image")(req, res, (err) => handleMulterError(err, next));
}

export function uploadMultipleImages(req, res, next) {
  uploader.array("images", 6)(req, res, (err) => handleMulterError(err, next));
}
