"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface ProductOption { _id: string; name: string; sku: string; sellingPrice: number; }
interface CartItem { productId: string; variantSku: string; name: string; unitPrice: number; qty: number; }

export default function PosPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "card">("cash");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ data: ProductOption[] }>("/products?limit=100&status=active")
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, []);

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  function addItem(p: ProductOption) {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantSku === p.sku);
      if (existing) return prev.map((i) => (i.variantSku === p.sku ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { productId: p._id, variantSku: p.sku, name: p.name, unitPrice: p.sellingPrice, qty: 1 }];
    });
  }

  const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);

  async function completeSale() {
    if (cart.length === 0) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: { _id: string } }>("/sales/pos", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.productId, variantSku: i.variantSku, qty: i.qty })),
          paymentMethod,
          discountAmount: Number(discountAmount) || 0,
          customerSnapshot: { name: customerName },
        }),
      });
      router.push(`/owner/sales/${res.data._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to complete sale");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <OwnerLayout title="POS Billing" subtitle="Create walk-in sales and generate printable invoices">
      {error && <div className="mb-4 rounded-lg bg-danger-container px-4 py-2 text-sm text-[#93000B]">{error}</div>}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product name or SKU..." className="mb-4 w-full rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm" />
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((p) => (
              <button key={p._id} onClick={() => addItem(p)} className="rounded-xl border border-outline-variant bg-white p-4 text-left shadow-sm hover:border-secondary">
                <p className="font-bold text-primary">{p.name}</p>
                <p className="font-mono text-xs text-[#4B5563]">{p.sku}</p>
                <p className="mt-1 font-mono text-sm font-bold text-secondary">₹{p.sellingPrice.toLocaleString("en-IN")}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="h-fit space-y-4 rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
          <h2 className="font-display text-lg font-bold text-primary">Bill Cart</h2>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <div className="divide-y divide-outline-variant text-xs">
            {cart.map((i) => (
              <div key={i.variantSku} className="flex items-center justify-between py-2">
                <span>{i.name} × {i.qty}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold">₹{i.unitPrice * i.qty}</span>
                  <button onClick={() => setCart(cart.filter((c) => c.variantSku !== i.variantSku))} className="text-danger">×</button>
                </div>
              </div>
            ))}
          </div>
          <input type="number" min="0" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} placeholder="Discount (₹)" className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as "cash" | "upi" | "card")} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm">
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
          </select>
          <p className="font-mono text-lg font-bold text-primary">Subtotal: ₹{subtotal.toLocaleString("en-IN")}</p>
          <button disabled={cart.length === 0 || submitting} onClick={completeSale} className="w-full rounded-lg bg-accent py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {submitting ? "Processing..." : "Complete Sale & Invoice"}
          </button>
        </div>
      </div>
    </OwnerLayout>
  );
}
