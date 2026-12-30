"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface Sale { _id: string; invoiceNumber: string; saleType: string; customerSnapshot: { name: string }; paymentMethod: string; grandTotal: number; createdAt: string; }

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Sale[] }>("/sales?limit=50").then((r) => setSales(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <OwnerLayout title="Sales & Invoices" subtitle="All completed POS sales and invoices">
      <div className="mb-4 flex justify-end">
        <Link href="/owner/pos" className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">+ New POS Sale</Link>
      </div>
      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading sales...</div>
        ) : sales.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No sales recorded yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {sales.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-primary">{s.invoiceNumber}</td>
                  <td className="px-4 py-3 text-xs">{s.customerSnapshot?.name}</td>
                  <td className="px-4 py-3 text-xs uppercase">{s.paymentMethod}</td>
                  <td className="px-4 py-3 font-mono text-xs font-bold">₹{s.grandTotal.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/owner/sales/${s._id}`} className="text-xs font-bold text-secondary hover:underline">Invoice →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </OwnerLayout>
  );
}
