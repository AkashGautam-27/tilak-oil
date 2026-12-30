import {
  uploadImageBuffer,
  deleteImage,
  replaceImage,
  isCloudinaryConfigured,
} from "./cloudinary.service.js";

/**
 * Image storage service backed by Cloudinary.
 * Reusable across Products, Companies, and Categories.
 * No image binaries are stored in MongoDB.
 */
export function normalizeProductImages(images = []) {
  if (!Array.isArray(images)) return [];

  const cleaned = images
    .map((img) => {
      if (typeof img === "string") {
        const url = img.trim();
        return url ? { url, alt: "", publicId: "", isPrimary: false } : null;
      }
      if (img && typeof img === "object" && img.url) {
        const url = String(img.url).trim();
        if (!url) return null;
        return {
          url,
          alt: String(img.alt || "").trim(),
          publicId: String(img.publicId || "").trim(),
          isPrimary: Boolean(img.isPrimary),
        };
      }
      return null;
    })
    .filter(Boolean);

  if (cleaned.length > 0 && !cleaned.some((img) => img.isPrimary)) {
    cleaned[0].isPrimary = true;
  }

  return cleaned;
}

export { uploadImageBuffer, deleteImage, replaceImage, isCloudinaryConfigured };
