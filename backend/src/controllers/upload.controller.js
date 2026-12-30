import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";
import {
  uploadImageBuffer,
  deleteImage,
  replaceImage,
} from "../services/imageStorage.service.js";

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Image file is required", "FILE_REQUIRED");
  }
  const folder = req.body?.folder || req.query?.folder || "products";
  const result = await uploadImageBuffer(req.file.buffer, { folder });
  return sendSuccess(res, {
    statusCode: 201,
    message: "Image uploaded successfully",
    data: result,
  });
});

export const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, "At least one image file is required", "FILE_REQUIRED");
  }
  const folder = req.body?.folder || req.query?.folder || "products";
  const results = await Promise.all(
    req.files.map((file) => uploadImageBuffer(file.buffer, { folder }))
  );
  return sendSuccess(res, {
    statusCode: 201,
    message: "Images uploaded successfully",
    data: results,
  });
});

export const removeImage = asyncHandler(async (req, res) => {
  const publicId = req.body?.publicId || req.query?.publicId;
  if (!publicId) {
    throw new ApiError(400, "publicId is required", "VALIDATION_ERROR");
  }
  const result = await deleteImage(publicId);
  return sendSuccess(res, {
    message: "Image deletion processed",
    data: result,
  });
});

export const putReplaceImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "New image file is required", "FILE_REQUIRED");
  }
  const oldPublicId = req.body?.oldPublicId || "";
  const folder = req.body?.folder || req.query?.folder || "products";
  const result = await replaceImage(req.file.buffer, oldPublicId, { folder });
  return sendSuccess(res, {
    message: "Image replaced successfully",
    data: result,
  });
});
