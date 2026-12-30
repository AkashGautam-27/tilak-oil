"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface OrderDetail {
  _id: string;
  orderNumber: string;
  customerSnapshot: { name: string; email: string; phone: string };
  deliveryAddress: { name: string; phone: string; street: string; city: string; state: string; pinCode: string };
  items: { name: string; variantSku: string; qty: number; unitPrice: number; lineTotal: number }[];
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  timeline: { status: string; note: string; timestamp: string }[];
}

const NEXT_MAP: Record<string, string[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Packed", "Cancelled"],
  Packed: ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

export default function OwnerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: OrderDetail }>(`/orders/${id}`);
    setOrder(res.data);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function updateStatus(status: string) {
    setToast("");
    try {
      await apiFetch(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      setToast(`Order updated to ${status}.`);
      load();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  return (
    <OwnerLayout title={order ? `Order ${order.orderNumber}` : "Order Detail"}>
      {toast && <div className="mb-4 rounded-lg bg-primary-container px-4 py-2 text-sm font-bold text-primary">{toast}</div>}
      {!order ? (
        <p className="text-sm text-[#4B5563]">Loading order...</p>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-lg font-bold text-primary">{order.orderNumber}</p>
                <p className="text-xs text-[#4B5563]">{order.customerSnapshot.name} • {order.customerSnapshot.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(NEXT_MAP[order.status] || []).map((next) => (
                  <button
                    key={next}
                    onClick={() => updateStatus(next)}
                    className={`rounded-lg px-4 py-1.5 text-xs font-bold text-white ${next === "Cancelled" ? "bg-danger" : "bg-primary"}`}
                  >
                    Mark {next}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 divide-y divide-outline-variant border-t border-outline-variant pt-3 text-sm">
              {order.items.map((it, i) => (
                <div key={i} className="flex justify-between py-2">
                  <span>{it.name} ({it.variantSku}) × {it.qty}</span>
                  <span className="font-mono font-bold">₹{it.lineTotal.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-right font-mono text-base font-bold text-primary">Total: ₹{order.grandTotal.toLocaleString("en-IN")}</p>
          </div>

          <div className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <h2 className="font-display text-sm font-bold text-primary">Order Timeline</h2>
            <div className="mt-3 space-y-2 text-xs">
              {order.timeline.map((t, i) => (
                <div key={i} className="flex justify-between border-b border-outline-variant pb-2">
                  <span><strong>{t.status}</strong> — {t.note}</span>
                  <span className="font-mono text-[#4B5563]">{new Date(t.timestamp).toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
