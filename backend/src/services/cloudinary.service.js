import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

let configured = false;

export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
  );
}

function ensureConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      500,
      "Cloudinary is not configured on the server. Set CLOUDINARY_* variables in backend/.env.",
      "CLOUDINARY_NOT_CONFIGURED"
    );
  }
  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinaryCloudName,
      api_key: env.cloudinaryApiKey,
      api_secret: env.cloudinaryApiSecret,
      secure: true,
    });
    configured = true;
  }
}

export async function uploadImageBuffer(buffer, { folder = "products" } = {}) {
  ensureConfigured();
  const safeFolder = `tilak-oil/${String(folder).replace(/[^a-zA-Z0-9_-]/g, "") || "products"}`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: safeFolder,
        resource_type: "image",
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new ApiError(502, error?.message || "Image upload failed", "UPLOAD_FAILED")
          );
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId) {
  if (!publicId || !isCloudinaryConfigured()) {
    return { deleted: false };
  }
  ensureConfigured();
  try {
    const result = await cloudinary.uploader.destroy(String(publicId), {
      resource_type: "image",
    });
    return { deleted: result?.result === "ok", result: result?.result };
  } catch (error) {
    console.error("[cloudinary] Failed to delete asset:", publicId, error.message);
    return { deleted: false, error: error.message };
  }
}

export async function replaceImage(buffer, oldPublicId, options = {}) {
  const uploaded = await uploadImageBuffer(buffer, options);
  if (oldPublicId) {
    await deleteImage(oldPublicId);
  }
  return uploaded;
}
