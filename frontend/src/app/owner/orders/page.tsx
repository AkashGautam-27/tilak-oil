"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface Order {
  _id: string;
  orderNumber: string;
  customerSnapshot: { name: string; email: string };
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
}

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "25", status: statusFilter });
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<{ data: Order[] }>(`/orders?${params.toString()}`);
      setOrders(res.data);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { load(); }, [load]);

  return (
    <OwnerLayout title="Orders" subtitle="Manage customer orders, payment statuses, and fulfillment">
      <div className="mb-6 flex flex-wrap gap-3">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order number or customer..." className="w-full max-w-sm rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm">
          <option value="all">All Status</option>
          {["Pending", "Confirmed", "Processing", "Packed", "Out for Delivery", "Delivered", "Cancelled"].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No customer orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-primary">{o.orderNumber}</td>
                    <td className="px-4 py-3 text-xs">{o.customerSnapshot?.name}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold">₹{o.grandTotal.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-xs">{o.paymentMethod.toUpperCase()} • {o.paymentStatus}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-primary-container px-2.5 py-0.5 text-xs font-bold text-primary">{o.status}</span></td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/owner/orders/${o._id}`} className="text-xs font-bold text-secondary hover:underline">Manage →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </OwnerLayout>
  );
}
