"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface Variant {
  name: string;
  sku: string;
  size: number;
  unit: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  availableQty: number;
}

interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  brandName: string;
  description: string;
  oilGrade?: string;
  vehicleCompatibility?: string[];
  images: { url: string }[];
  mrp: number;
  sellingPrice: number;
  discount: number;
  availableQty: number;
  variants: Variant[];
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [selectedSku, setSelectedSku] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    apiFetch<{ data: ProductDetail }>(`/catalog/products/${slug}`)
      .then((res) => {
        setProduct(res.data);
        setSelectedSku(res.data.variants?.[0]?.sku || res.data.sku);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const activeVariant = product?.variants?.find((v) => v.sku === selectedSku);
  const price = activeVariant ? activeVariant.sellingPrice : product?.sellingPrice || 0;
  const mrp = activeVariant ? activeVariant.mrp : product?.mrp || 0;
  const stock = activeVariant ? activeVariant.availableQty : product?.availableQty || 0;

  async function handleAddToCart() {
    if (!user) { router.push("/login"); return; }
    setMessage("");
    try {
      await apiFetch("/cart/items", {
        method: "POST",
        body: JSON.stringify({ productId: product?._id, variantSku: selectedSku, qty: 1 }),
      });
      setMessage("Added to cart successfully.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to add to cart");
    }
  }

  async function handleWishlist() {
    if (!user) { router.push("/login"); return; }
    setMessage("");
    try {
      await apiFetch(`/wishlist/${product?._id}`, { method: "POST" });
      setMessage("Saved to wishlist.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save to wishlist");
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <StoreHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        {loading ? (
          <p className="text-sm text-[#4B5563]">Loading product...</p>
        ) : !product ? (
          <div className="rounded-xl border border-outline-variant bg-white p-8 text-center text-sm text-[#4B5563]">Product not found.</div>
        ) : (
          <div className="grid gap-8 rounded-2xl border border-outline-variant bg-white p-6 shadow-sm md:grid-cols-2 lg:p-8">
            <div className="flex min-h-[280px] items-center justify-center overflow-hidden rounded-xl bg-[#F8FAFC]">
              {product.images?.[0]?.url ? (
                <img src={product.images[0].url} alt={product.name} className="max-h-96 w-full object-contain" />
              ) : (
                <span className="font-mono text-sm text-[#4B5563]">No Image</span>
              )}
            </div>

            <div className="space-y-4">
              <p className="text-xs font-bold uppercase text-secondary">{product.brandName}</p>
              <h1 className="font-display text-2xl font-bold text-primary">{product.name}</h1>
              <p className="font-mono text-xs text-[#4B5563]">SKU: {selectedSku} {product.oilGrade ? `• ${product.oilGrade}` : ""}</p>

              <div className="flex items-baseline gap-3 font-mono">
                <span className="text-3xl font-bold text-primary">₹{price.toLocaleString("en-IN")}</span>
                {mrp > price && <span className="text-sm text-[#4B5563] line-through">₹{mrp.toLocaleString("en-IN")}</span>}
              </div>

              <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${stock > 0 ? "bg-success-container text-[#14532D]" : "bg-danger-container text-[#93000B]"}`}>
                {stock > 0 ? `In Stock (${stock} available)` : "Out of Stock"}
              </span>

              {product.variants?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase text-[#4B5563]">Select Packaging Variant</p>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.sku}
                        onClick={() => setSelectedSku(v.sku)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${selectedSku === v.sku ? "border-secondary bg-secondary-container text-primary" : "border-outline-variant bg-white text-[#4B5563]"}`}
                      >
                        {v.name} ({v.size} {v.unit})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.description && <p className="text-sm text-[#4B5563]">{product.description}</p>}

              {message && <p className="rounded-lg bg-primary-container px-3 py-2 text-xs font-bold text-primary">{message}</p>}

              <div className="flex flex-wrap gap-3 pt-2">
                <button disabled={stock === 0} onClick={handleAddToCart} className="rounded-lg bg-accent px-6 py-2.5 text-sm font-bold text-white disabled:opacity-50">
                  Add to Cart
                </button>
                <button onClick={handleWishlist} className="rounded-lg border border-outline-variant px-6 py-2.5 text-sm font-bold text-primary">
                  Save to Wishlist
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
