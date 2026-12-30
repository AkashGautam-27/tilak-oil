"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface WishItem { _id: string; name: string; slug: string; sellingPrice: number; companyId?: { name: string }; }

export default function WishlistPage() {
  const [items, setItems] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: WishItem[] }>("/wishlist");
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function remove(id: string) {
    await apiFetch(`/wishlist/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">My Wishlist</h1>
          {loading ? (
            <p className="text-sm text-[#4B5563]">Loading wishlist...</p>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-white p-10 text-center text-sm text-[#4B5563]">Your wishlist is empty.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <div key={p._id} className="rounded-xl border border-outline-variant bg-white p-4 shadow-sm">
                  <p className="text-xs font-bold uppercase text-secondary">{p.companyId?.name}</p>
                  <Link href={`/products/${p.slug}`} className="mt-1 block font-display text-sm font-bold text-primary hover:underline">{p.name}</Link>
                  <p className="mt-2 font-mono text-sm font-bold text-primary">₹{p.sellingPrice.toLocaleString("en-IN")}</p>
                  <button onClick={() => remove(p._id)} className="mt-3 text-xs font-bold text-danger">Remove</button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
