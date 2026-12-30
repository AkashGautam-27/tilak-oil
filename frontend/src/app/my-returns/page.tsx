"use client";

import React, { useEffect, useState } from "react";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface ReturnItem { _id: string; orderNumber: string; reason: string; status: string; refundAmount: number; refundStatus: string; createdAt: string; }

export default function MyReturnsPage() {
  const [returns, setReturns] = useState<ReturnItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: ReturnItem[] }>("/returns/my-returns").then((r) => setReturns(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">My Returns</h1>
          {loading ? (
            <p className="text-sm text-[#4B5563]">Loading returns...</p>
          ) : returns.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-white p-10 text-center text-sm text-[#4B5563]">No return requests yet.</div>
          ) : (
            <div className="space-y-3">
              {returns.map((r) => (
                <div key={r._id} className="rounded-xl border border-outline-variant bg-white p-4 shadow-sm">
                  <div className="flex justify-between">
                    <span className="font-mono text-sm font-bold text-primary">{r.orderNumber}</span>
                    <span className="rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-bold text-primary">{r.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#4B5563]">Reason: {r.reason}</p>
                  <p className="mt-1 font-mono text-xs font-bold text-primary">Refund: ₹{r.refundAmount} ({r.refundStatus})</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
