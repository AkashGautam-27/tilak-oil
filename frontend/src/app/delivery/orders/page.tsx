"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { DeliveryLayout } from "@/components/layout/DeliveryLayout";
import { apiFetch } from "@/lib/api";

interface Order { _id: string; orderNumber: string; status: string; grandTotal: number; paymentMethod: string; deliveryAddress: { name: string; city: string }; }

export default function DeliveryOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: Order[] }>("/delivery/orders").then((r) => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <DeliveryLayout title="Assigned Orders">
      {loading ? (
        <p className="text-sm text-[#4B5563]">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-white p-6 text-center text-sm text-[#4B5563]">No assigned orders.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o._id} href={`/delivery/orders/${o._id}`} className="block rounded-xl border border-outline-variant bg-white p-4 shadow-sm">
              <div className="flex justify-between">
                <span className="font-mono text-sm font-bold text-primary">{o.orderNumber}</span>
                <span className="rounded-full bg-primary-container px-2 py-0.5 text-[10px] font-bold text-primary">{o.status}</span>
              </div>
              <p className="mt-1 text-xs text-[#4B5563]">{o.deliveryAddress.name} • {o.deliveryAddress.city}</p>
              <p className="mt-1 font-mono text-xs font-bold text-primary">{o.paymentMethod.toUpperCase()} • ₹{o.grandTotal}</p>
            </Link>
          ))}
        </div>
      )}
    </DeliveryLayout>
  );
}
