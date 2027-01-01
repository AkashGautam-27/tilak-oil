"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface Purchase {
  _id: string;
  invoiceNumber: string;
  supplierId: { _id: string; name: string; companyName: string };
  purchaseDate: string;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  status: "draft" | "received" | "cancelled";
  items: { variantSku: string; name: string; qty: number; unitPrice: number; lineTotal: number }[];
}

interface RefOption { _id: string; name: string; companyName?: string; sku?: string; }

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<RefOption[]>([]);
  const [products, setProducts] = useState<RefOption[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ supplierId: "", invoiceNumber: "", taxTotal: "0", notes: "" });
  const [items, setItems] = useState([{ productId: "", variantSku: "", qty: "1", unitPrice: "0" }]);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "25", status: statusFilter });
      const res = await apiFetch<{ data: Purchase[] }>(`/purchases?${params.toString()}`);
      setPurchases(res.data);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to load purchases");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { fetchPurchases(); }, [fetchPurchases]);
  useEffect(() => {
    Promise.all([
      apiFetch<{ data: RefOption[] }>("/suppliers?limit=100"),
      apiFetch<{ data: RefOption[] }>("/products?limit=100"),
    ]).then(([sRes, pRes]) => {
      setSuppliers(sRes.data);
      setProducts(pRes.data);
    }).catch(() => { });
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch("/purchases", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          taxTotal: Number(form.taxTotal) || 0,
          items: items.map((i) => ({
            productId: i.productId,
            variantSku: i.variantSku,
            qty: Number(i.qty),
            unitPrice: Number(i.unitPrice),
          })),
        }),
      });
      showToast("success", "Draft purchase created.");
      setModalOpen(false);
      fetchPurchases();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to create purchase");
    }
  }

  async function handleAction(id: string, action: "receive" | "cancel") {
    try {
      await apiFetch(`/purchases/${id}/${action}`, { method: "POST" });
      showToast("success", action === "receive" ? "Purchase received & stock updated." : "Purchase cancelled.");
      fetchPurchases();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <OwnerLayout title="Purchases" subtitle="Draft → Received → Cancelled (stock increases only on Receive)">
      {toast && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${toast.type === "success" ? "border-success/30 bg-success-container text-[#14532D]" : "border-danger/30 bg-danger-container text-[#93000B]"}`}>
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm">
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="received">Received</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={() => setModalOpen(true)} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">+ New Purchase</button>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading purchases...</div>
        ) : purchases.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No purchase entries yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {purchases.map((p) => (
                  <tr key={p._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">{p.invoiceNumber}</td>
                    <td className="px-4 py-3 text-xs">{p.supplierId?.companyName || p.supplierId?.name || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-primary">₹{p.grandTotal.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${p.status === "received" ? "bg-success-container text-[#14532D]" : p.status === "cancelled" ? "bg-danger-container text-[#93000B]" : "bg-warning-container text-[#78350F]"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {p.status === "draft" ? (
                        <div className="inline-flex gap-2">
                          <button onClick={() => handleAction(p._id, "receive")} className="rounded-lg bg-success px-3 py-1 text-xs font-bold text-white">Receive</button>
                          <button onClick={() => handleAction(p._id, "cancel")} className="rounded-lg border border-danger/30 px-3 py-1 text-xs font-bold text-danger">Cancel</button>
                        </div>
                      ) : (
                        <span className="text-xs text-[#4B5563]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">New Draft Purchase</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <select required value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
                  <option value="">Select Supplier *</option>
                  {suppliers.map((s) => (<option key={s._id} value={s._id}>{s.companyName || s.name}</option>))}
                </select>
                <input required placeholder="Invoice Number *" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm uppercase" />
              </div>

              <div className="space-y-2 rounded-xl border border-outline-variant bg-[#F8FAFC] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Purchase Items</span>
                  <button type="button" onClick={() => setItems([...items, { productId: "", variantSku: "", qty: "1", unitPrice: "0" }])} className="rounded bg-secondary px-2 py-1 text-xs font-bold text-white">+ Item</button>
                </div>
                {items.map((it, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-4">
                    <select required value={it.productId} onChange={(e) => {
                      const p = products.find((x) => x._id === e.target.value);
                      setItems(items.map((row, idx) => idx === i ? { ...row, productId: e.target.value, variantSku: p?.sku || "" } : row));
                    }} className="rounded border border-outline-variant bg-white px-2 py-1 text-xs">
                      <option value="">Product</option>
                      {products.map((p) => (<option key={p._id} value={p._id}>{p.name}</option>))}
                    </select>
                    <input required placeholder="SKU" value={it.variantSku} onChange={(e) => setItems(items.map((row, idx) => idx === i ? { ...row, variantSku: e.target.value } : row))} className="rounded border border-outline-variant px-2 py-1 font-mono text-xs uppercase" />
                    <input required type="number" min="1" placeholder="Qty" value={it.qty} onChange={(e) => setItems(items.map((row, idx) => idx === i ? { ...row, qty: e.target.value } : row))} className="rounded border border-outline-variant px-2 py-1 font-mono text-xs" />
                    <input required type="number" min="0" step="0.01" placeholder="Unit Price" value={it.unitPrice} onChange={(e) => setItems(items.map((row, idx) => idx === i ? { ...row, unitPrice: e.target.value } : row))} className="rounded border border-outline-variant px-2 py-1 font-mono text-xs" />
                  </div>
                ))}
              </div>

              <input type="number" min="0" step="0.01" placeholder="Tax Total (₹)" value={form.taxTotal} onChange={(e) => setForm({ ...form, taxTotal: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
                <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">Create Draft</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
