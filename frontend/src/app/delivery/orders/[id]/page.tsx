"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DeliveryLayout } from "@/components/layout/DeliveryLayout";
import { apiFetch } from "@/lib/api";

interface OrderDetail {
  _id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  grandTotal: number;
  codCollected: boolean;
  deliveryAddress: { name: string; phone: string; street: string; city: string; state: string; pinCode: string };
}

export default function DeliveryOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [otp, setOtp] = useState("");
  const [codAmount, setCodAmount] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: OrderDetail }>(`/delivery/orders/${id}`);
    setOrder(res.data);
    setCodAmount(String(res.data.grandTotal));
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function startDelivery() {
    setMsg("");
    try {
      await apiFetch(`/delivery/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: "Out for Delivery" }) });
      setMsg("Order marked Out for Delivery. OTP sent to customer's email.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to start delivery");
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch(`/delivery/orders/${id}/verify-otp`, { method: "POST", body: JSON.stringify({ otp }) });
      setMsg("OTP verified! Order delivered.");
      setOtp("");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "OTP verification failed");
    }
  }

  async function collectCod() {
    setMsg("");
    try {
      await apiFetch(`/delivery/orders/${id}/collect-cod`, { method: "POST", body: JSON.stringify({ amount: Number(codAmount) }) });
      setMsg("COD collection recorded.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "COD collection failed");
    }
  }

  return (
    <DeliveryLayout title={order?.orderNumber || "Order Detail"}>
      {msg && <div className="mb-3 rounded-lg bg-primary-container px-3 py-2 text-xs font-bold text-primary">{msg}</div>}
      {!order ? (
        <p className="text-sm text-[#4B5563]">Loading...</p>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-outline-variant bg-white p-4 text-sm">
            <p className="font-bold text-primary">{order.deliveryAddress.name}</p>
            <p className="text-xs text-[#4B5563]">{order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pinCode}</p>
            <a href={`tel:${order.deliveryAddress.phone}`} className="mt-2 inline-block font-mono text-xs font-bold text-secondary">Call {order.deliveryAddress.phone}</a>
            <p className="mt-2 text-xs font-bold">Status: {order.status}</p>
          </div>

          {order.status !== "Out for Delivery" && order.status !== "Delivered" && (
            <button onClick={startDelivery} className="w-full rounded-lg bg-primary py-3 text-sm font-bold text-white">Start Delivery (Send OTP)</button>
          )}

          {order.status === "Out for Delivery" && (
            <form onSubmit={verifyOtp} className="space-y-3 rounded-xl border border-outline-variant bg-white p-4">
              <p className="text-xs font-bold text-primary">Enter Customer 6-Digit OTP</p>
              <input required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="000000" className="w-full rounded-lg border border-outline-variant px-3 py-2 text-center font-mono text-lg tracking-widest" />
              <button type="submit" className="w-full rounded-lg bg-accent py-2.5 text-sm font-bold text-white">Verify OTP &amp; Complete</button>
            </form>
          )}

          {order.paymentMethod === "cod" && !order.codCollected && (
            <div className="space-y-3 rounded-xl border border-outline-variant bg-white p-4">
              <p className="text-xs font-bold text-primary">Collect COD Amount (₹{order.grandTotal})</p>
              <input type="number" value={codAmount} onChange={(e) => setCodAmount(e.target.value)} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
              <button onClick={collectCod} className="w-full rounded-lg bg-success py-2.5 text-sm font-bold text-white">Confirm Cash Collected</button>
            </div>
          )}
        </div>
      )}
    </DeliveryLayout>
  );
}
