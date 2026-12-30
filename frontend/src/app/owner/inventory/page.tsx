"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface InventoryRow {
  _id: string;
  productId: { _id: string; name: string; sku: string; brandName?: string };
  variantSku: string;
  availableQty: number;
  reservedQty: number;
  reorderLevel: number;
  lastStockUpdate: string;
}

interface MovementRow {
  _id: string;
  variantSku: string;
  type: string;
  qtyChange: number;
  prevQty: number;
  newQty: number;
  reason: string;
  performedBy?: { name: string };
  createdAt: string;
}

interface ProductOption {
  _id: string;
  name: string;
  sku: string;
  variants: { _id?: string; name: string; sku: string }[];
}

export default function InventoryPage() {
  const [tab, setTab] = useState<"stock" | "movements">("stock");
  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [adjustOpen, setAdjustOpen] = useState(false);
  const [form, setForm] = useState({
    productId: "",
    variantSku: "",
    type: "in" as "in" | "out" | "adjustment",
    qtyChange: "1",
    reorderLevel: "5",
    reason: "",
  });

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "stock") {
        const params = new URLSearchParams({ limit: "50", lowStock: String(lowStockOnly) });
        if (search.trim()) params.set("search", search.trim());
        const res = await apiFetch<{ data: InventoryRow[] }>(`/inventory?${params.toString()}`);
        setRows(res.data);
      } else {
        const res = await apiFetch<{ data: MovementRow[] }>("/inventory/movements?limit=50");
        setMovements(res.data);
      }
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  }, [tab, search, lowStockOnly]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    apiFetch<{ data: ProductOption[] }>("/products?limit=100")
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, []);

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/inventory/adjust", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          qtyChange: Number(form.qtyChange),
          reorderLevel: Number(form.reorderLevel),
        }),
      });
      showToast("success", "Stock updated successfully.");
      setAdjustOpen(false);
      fetchData();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Stock update failed");
    }
  }

  return (
    <OwnerLayout title="Inventory" subtitle="Variant-wise stock tracking, low-stock alerts, and movement history">
      {toast && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${toast.type === "success" ? "border-success/30 bg-success-container text-[#14532D]" : "border-danger/30 bg-danger-container text-[#93000B]"}`}>
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button onClick={() => setTab("stock")} className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === "stock" ? "bg-primary text-white" : "border border-outline-variant bg-white text-[#4B5563]"}`}>Current Stock</button>
          <button onClick={() => setTab("movements")} className={`rounded-lg px-4 py-2 text-sm font-bold ${tab === "movements" ? "bg-primary text-white" : "border border-outline-variant bg-white text-[#4B5563]"}`}>Movement History</button>
        </div>

        <button onClick={() => setAdjustOpen(true)} className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">+ Adjust Stock</button>
      </div>

      {tab === "stock" && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by SKU..." className="w-full max-w-xs rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm text-[#4B5563]">
              <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
              Low stock only
            </label>
          </div>

          <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
            {loading ? (
              <div className="p-8 text-center text-sm text-[#4B5563]">Loading inventory...</div>
            ) : rows.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#4B5563]">No inventory records yet. Adjust stock or receive a purchase to initialize.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                    <tr>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Available</th>
                      <th className="px-4 py-3">Reorder Level</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {rows.map((r) => {
                      const isLow = r.availableQty <= r.reorderLevel;
                      return (
                        <tr key={r._id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{r.variantSku}</td>
                          <td className="px-4 py-3 text-sm">{r.productId?.name || "—"}</td>
                          <td className="px-4 py-3 font-mono font-bold text-primary">{r.availableQty}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[#4B5563]">{r.reorderLevel}</td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${r.availableQty === 0 ? "bg-danger-container text-[#93000B]" : isLow ? "bg-warning-container text-[#78350F]" : "bg-success-container text-[#14532D]"}`}>
                              {r.availableQty === 0 ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {tab === "movements" && (
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-[#4B5563]">Loading movement history...</div>
          ) : movements.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4B5563]">No stock movements recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Change</th>
                    <th className="px-4 py-3">Prev → New</th>
                    <th className="px-4 py-3">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {movements.map((m) => (
                    <tr key={m._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{m.variantSku}</td>
                      <td className="px-4 py-3 text-xs font-bold uppercase text-secondary">{m.type}</td>
                      <td className={`px-4 py-3 font-mono text-xs font-bold ${m.qtyChange > 0 ? "text-success" : "text-danger"}`}>
                        {m.qtyChange > 0 ? `+${m.qtyChange}` : m.qtyChange}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#4B5563]">{m.prevQty} → {m.newQty}</td>
                      <td className="px-4 py-3 text-xs text-[#4B5563]">{m.reason || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {adjustOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">Adjust Stock</h2>
            <form onSubmit={handleAdjust} className="mt-4 space-y-3">
              <select
                required
                value={form.productId}
                onChange={(e) => {
                  const p = products.find((item) => item._id === e.target.value);
                  setForm({ ...form, productId: e.target.value, variantSku: p?.variants?.[0]?.sku || p?.sku || "" });
                }}
                className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
              >
                <option value="">Select Product</option>
                {products.map((p) => (<option key={p._id} value={p._id}>{p.name} ({p.sku})</option>))}
              </select>
              <input required placeholder="Variant SKU" value={form.variantSku} onChange={(e) => setForm({ ...form, variantSku: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm uppercase" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as "in" | "out" | "adjustment" })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
                  <option value="in">Stock In (+)</option>
                  <option value="out">Stock Out (-)</option>
                  <option value="adjustment">Adjustment (+/-)</option>
                </select>
                <input required type="number" placeholder="Qty" value={form.qtyChange} onChange={(e) => setForm({ ...form, qtyChange: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
              </div>
              <input type="number" min="0" placeholder="Reorder Level" value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
              <input placeholder="Reason (optional)" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAdjustOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
                <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">Update Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
