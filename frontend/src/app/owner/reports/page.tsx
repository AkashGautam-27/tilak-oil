"use client";

import React, { useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface SalesReport { posCount: number; posRevenue: number; onlineCount: number; onlineRevenue: number; totalRevenue: number; }
interface PurchaseReport { count: number; totalSpent: number; }

export default function ReportsPage() {
  const [sales, setSales] = useState<SalesReport | null>(null);
  const [purchases, setPurchases] = useState<PurchaseReport | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: SalesReport }>("/reports/sales"),
      apiFetch<{ data: PurchaseReport }>("/reports/purchases"),
    ]).then(([s, p]) => {
      setSales(s.data);
      setPurchases(p.data);
    }).catch(() => {});
  }, []);

  return (
    <OwnerLayout title="Reports & Analytics" subtitle="Real POS + Online revenue without double-counting">
      <div className="mb-6 flex justify-end gap-2">
        <a
          href={`${API_BASE_URL}/reports/export-pdf`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white"
        >
          Export PDF Report
        </a>
        <a href={`${API_BASE_URL}/reports/export`} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">
          Export Sales CSV
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#4B5563]">POS Sales ({sales?.posCount ?? 0})</p>
          <p className="mt-2 font-mono text-2xl font-bold text-primary">₹{(sales?.posRevenue ?? 0).toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#4B5563]">Online Sales ({sales?.onlineCount ?? 0})</p>
          <p className="mt-2 font-mono text-2xl font-bold text-primary">₹{(sales?.onlineRevenue ?? 0).toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#4B5563]">Total Revenue</p>
          <p className="mt-2 font-mono text-2xl font-bold text-success">₹{(sales?.totalRevenue ?? 0).toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-[#4B5563]">Received Purchases ({purchases?.count ?? 0})</p>
          <p className="mt-2 font-mono text-2xl font-bold text-warning">₹{(purchases?.totalSpent ?? 0).toLocaleString("en-IN")}</p>
        </div>
      </div>
    </OwnerLayout>
  );
}
