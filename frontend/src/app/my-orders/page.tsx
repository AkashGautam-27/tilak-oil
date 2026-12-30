"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Order {
  _id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  grandTotal: number;
  createdAt: string;
  items: { name: string; variantSku: string; qty: number; unitPrice: number }[];
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Order[] }>("/orders/my-orders")
      .then((res) => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">My Orders</h1>
          {loading ? (
            <p className="text-sm text-[#4B5563]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-white p-10 text-center shadow-sm">
              <p className="text-sm text-[#4B5563]">You have not placed any orders yet.</p>
              <Link href="/products" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white">Browse Products</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o._id} className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-primary">{o.orderNumber}</p>
                      <p className="text-xs text-[#4B5563]">{new Date(o.createdAt).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-bold text-primary">{o.status}</span>
                      <span className="rounded-full bg-warning-container px-2.5 py-0.5 text-xs font-bold text-[#78350F]">{o.paymentMethod.toUpperCase()} • {o.paymentStatus}</span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-[#4B5563]">
                    {o.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{it.name} ({it.variantSku}) × {it.qty}</span>
                        <span className="font-mono">₹{(it.unitPrice * it.qty).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex justify-end font-mono text-sm font-bold text-primary">
                    Total: ₹{o.grandTotal.toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
