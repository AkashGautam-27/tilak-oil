"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface CartItem {
  productId: string;
  slug: string;
  name: string;
  variantName: string;
  variantSku: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  availableQty: number;
}

export default function CartPage() {
  const [cart, setCart] = useState<{ items: CartItem[]; itemCount: number; subtotal: number }>({
    items: [],
    itemCount: 0,
    subtotal: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: { items: CartItem[]; itemCount: number; subtotal: number } }>("/cart");
      setCart(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cart");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadCart(); }, [loadCart]);

  async function updateQty(sku: string, qty: number) {
    setError("");
    try {
      const res = await apiFetch<{ data: { items: CartItem[]; itemCount: number; subtotal: number } }>(`/cart/items/${sku}`, {
        method: "PUT",
        body: JSON.stringify({ qty }),
      });
      setCart(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update quantity");
    }
  }

  async function removeItem(sku: string) {
    const res = await apiFetch<{ data: { items: CartItem[]; itemCount: number; subtotal: number } }>(`/cart/items/${sku}`, { method: "DELETE" });
    setCart(res.data);
  }

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">Shopping Cart ({cart.itemCount})</h1>
          {error && <p className="mb-4 rounded-lg border border-danger/30 bg-danger-container px-4 py-2 text-sm text-[#93000B]">{error}</p>}
          {loading ? (
            <p className="text-sm text-[#4B5563]">Loading cart...</p>
          ) : cart.items.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-white p-10 text-center">
              <p className="text-sm text-[#4B5563]">Your cart is empty.</p>
              <Link href="/products" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white">Browse Products</Link>
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                {cart.items.map((item) => (
                  <div key={item.variantSku} className="flex items-center justify-between gap-4 rounded-xl border border-outline-variant bg-white p-4 shadow-sm">
                    <div>
                      <Link href={`/products/${item.slug}`} className="font-bold text-primary hover:underline">{item.name}</Link>
                      <p className="font-mono text-xs text-[#4B5563]">{item.variantName} • {item.variantSku}</p>
                      <p className="mt-1 font-mono text-sm font-bold text-primary">₹{item.unitPrice.toLocaleString("en-IN")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => item.qty > 1 && updateQty(item.variantSku, item.qty - 1)} className="rounded border border-outline-variant px-2 py-1 text-sm">-</button>
                      <span className="w-8 text-center font-mono text-sm font-bold">{item.qty}</span>
                      <button onClick={() => updateQty(item.variantSku, item.qty + 1)} className="rounded border border-outline-variant px-2 py-1 text-sm">+</button>
                      <button onClick={() => removeItem(item.variantSku)} className="ml-2 text-xs font-bold text-danger">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="h-fit rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-primary">Summary</h2>
                <div className="mt-4 flex justify-between font-mono text-sm">
                  <span>Subtotal</span>
                  <span className="font-bold text-primary">₹{cart.subtotal.toLocaleString("en-IN")}</span>
                </div>
                <Link href="/checkout" className="mt-6 block w-full rounded-lg bg-accent py-2.5 text-center text-sm font-bold text-white">
                  Proceed to Checkout
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
