"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DeliveryLayout } from "@/components/layout/DeliveryLayout";
import { apiFetch } from "@/lib/api";

interface Stats { assignedCount: number; pendingCount: number; deliveredCount: number; todayDeliveries: number; codCollectedTotal: number; }

export default function DeliveryDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    apiFetch<{ data: Stats }>("/delivery/dashboard").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <DeliveryLayout title="Tilak Oil Rider">
      {!stats ? (
        <p className="text-sm text-[#4B5563]">Loading dashboard...</p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-outline-variant bg-white p-4"><p className="text-xs font-bold text-[#4B5563]">Assigned</p><p className="mt-1 font-mono text-2xl font-bold text-primary">{stats.assignedCount}</p></div>
            <div className="rounded-xl border border-outline-variant bg-white p-4"><p className="text-xs font-bold text-[#4B5563]">Pending</p><p className="mt-1 font-mono text-2xl font-bold text-warning">{stats.pendingCount}</p></div>
            <div className="rounded-xl border border-outline-variant bg-white p-4"><p className="text-xs font-bold text-[#4B5563]">Today Delivered</p><p className="mt-1 font-mono text-2xl font-bold text-success">{stats.todayDeliveries}</p></div>
            <div className="rounded-xl border border-outline-variant bg-white p-4"><p className="text-xs font-bold text-[#4B5563]">COD Collected</p><p className="mt-1 font-mono text-xl font-bold text-primary">₹{stats.codCollectedTotal}</p></div>
          </div>
          <Link href="/delivery/orders" className="block rounded-lg bg-accent py-3 text-center text-sm font-bold text-white">View Assigned Orders</Link>
        </div>
      )}
    </DeliveryLayout>
  );
}
