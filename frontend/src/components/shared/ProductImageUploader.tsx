"use client";

import React, { useState } from "react";

export interface UploadedImageItem {
  url: string;
  publicId?: string;
  alt?: string;
  isPrimary?: boolean;
}

interface ProductImageUploaderProps {
  images: UploadedImageItem[];
  onChange: (next: UploadedImageItem[]) => void;
  folder?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export function ProductImageUploader({
  images,
  onChange,
  folder = "products",
}: ProductImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError("");
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    for (const file of files) {
      if (!allowed.includes(file.type)) {
        setError("Only JPEG, PNG, and WEBP images are allowed.");
        e.target.value = "";
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be 5 MB or smaller.");
        e.target.value = "";
        return;
      }
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("folder", folder);
      files.forEach((f) => formData.append("images", f));

      const res = await fetch(`${API_BASE_URL}/uploads/images`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to upload images");
      }

      const uploaded: UploadedImageItem[] = (json.data || []).map(
        (item: { url: string; publicId: string }) => ({
          url: item.url,
          publicId: item.publicId,
          isPrimary: false,
        })
      );

      const merged = [...images, ...uploaded];
      if (merged.length > 0 && !merged.some((img) => img.isPrimary)) {
        merged[0].isPrimary = true;
      }
      onChange(merged);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function setPrimary(index: number) {
    onChange(images.map((img, i) => ({ ...img, isPrimary: i === index })));
  }

  async function removeImage(index: number) {
    const target = images[index];
    const next = images.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((img) => img.isPrimary)) {
      next[0].isPrimary = true;
    }
    onChange(next);

    if (target?.publicId) {
      try {
        await fetch(`${API_BASE_URL}/uploads/image`, {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: target.publicId }),
        });
      } catch {
        // Ignore best-effort cleanup error in UI
      }
    }
  }

  return (
    <div className="rounded-xl border border-outline-variant bg-[#F8FAFC] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-bold text-primary">Product Images</h3>
          <p className="text-xs text-[#4B5563]">JPEG, PNG, or WEBP • Max 5 MB each</p>
        </div>
        <label className="cursor-pointer rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-white hover:bg-secondary/90">
          {uploading ? "Uploading..." : "+ Upload Images"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={handleFiles}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <p className="mt-2 rounded-lg border border-danger/30 bg-danger-container px-3 py-1.5 text-xs text-[#93000B]">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className={`relative overflow-hidden rounded-lg border bg-white p-1.5 ${
                img.isPrimary ? "border-secondary ring-1 ring-secondary" : "border-outline-variant"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt || `Product ${idx + 1}`}
                className="h-24 w-full rounded object-cover"
              />
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setPrimary(idx)}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    img.isPrimary
                      ? "bg-secondary text-white"
                      : "border border-outline-variant text-[#4B5563] hover:bg-[#F8FAFC]"
                  }`}
                >
                  {img.isPrimary ? "Primary" : "Set Primary"}
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="rounded border border-danger/30 px-1.5 py-0.5 text-[10px] font-bold text-danger"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
