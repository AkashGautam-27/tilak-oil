"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface ReturnDetail {
  _id: string;
  orderNumber: string;
  reason: string;
  description: string;
  status: string;
  refundAmount: number;
  refundStatus: string;
  stockRestored: boolean;
  items: { name: string; variantSku: string; qty: number; lineTotal: number }[];
}

export default function OwnerReturnDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [ret, setRet] = useState<ReturnDetail | null>(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const res = await apiFetch<{ data: ReturnDetail }>(`/returns/${id}`);
    setRet(res.data);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function act(path: string, body?: object) {
    setMsg("");
    try {
      await apiFetch(`/returns/${id}${path}`, { method: "PATCH", body: body ? JSON.stringify(body) : undefined });
      setMsg("Updated successfully.");
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <OwnerLayout title={ret ? `Return — ${ret.orderNumber}` : "Return Detail"}>
      {msg && <div className="mb-4 rounded-lg bg-primary-container px-4 py-2 text-sm font-bold text-primary">{msg}</div>}
      {!ret ? (
        <p className="text-sm text-[#4B5563]">Loading...</p>
      ) : (
        <div className="space-y-4 rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-lg font-bold text-primary">{ret.orderNumber}</p>
              <p className="text-xs text-[#4B5563]">Status: <strong>{ret.status}</strong> • Refund: <strong>₹{ret.refundAmount}</strong> ({ret.refundStatus})</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ret.status === "Requested" && (
                <>
                  <button onClick={() => act("/approve")} className="rounded-lg bg-success px-3 py-1.5 text-xs font-bold text-white">Approve</button>
                  <button onClick={() => act("/reject", { rejectionReason: "Rejected by owner" })} className="rounded-lg bg-danger px-3 py-1.5 text-xs font-bold text-white">Reject</button>
                </>
              )}
              {ret.status === "Approved" && (
                <button onClick={() => act("/receive-items")} className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white">Mark Items Received &amp; Restock</button>
              )}
              {ret.status === "Items Received" && (
                <button onClick={() => act("/refund-status", { refundStatus: "Initiated" })} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-white">Initiate Refund</button>
              )}
              {ret.status === "Refund Initiated" && (
                <button onClick={() => act("/refund-status", { refundStatus: "Completed" })} className="rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white">Mark Refund Completed</button>
              )}
            </div>
          </div>
          <p className="text-sm text-[#4B5563]"><strong>Reason:</strong> {ret.reason}</p>
          <div className="divide-y divide-outline-variant border-t border-outline-variant pt-3 text-sm">
            {ret.items.map((it, i) => (
              <div key={i} className="flex justify-between py-2">
                <span>{it.name} ({it.variantSku}) × {it.qty}</span>
                <span className="font-mono font-bold">₹{it.lineTotal}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
