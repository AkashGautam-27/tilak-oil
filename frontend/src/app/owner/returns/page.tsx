"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface ReturnRow { _id: string; orderNumber: string; customerId?: { name: string }; status: string; refundAmount: number; refundStatus: string; }

export default function OwnerReturnsPage() {
  const [returns, setReturns] = useState<ReturnRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: ReturnRow[] }>("/returns").then((r) => setReturns(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <OwnerLayout title="Returns & Refunds" subtitle="Approve, reject, receive items, and track refunds">
      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading returns...</div>
        ) : returns.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No return requests yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
              <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Refund</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {returns.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-primary">{r.orderNumber}</td>
                  <td className="px-4 py-3 text-xs">{r.customerId?.name || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs font-bold">₹{r.refundAmount}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-bold text-primary">{r.status}</span></td>
                  <td className="px-4 py-3 text-right"><Link href={`/owner/returns/${r._id}`} className="text-xs font-bold text-secondary hover:underline">Manage →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </OwnerLayout>
  );
}
