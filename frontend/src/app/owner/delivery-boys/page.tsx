"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface DeliveryBoy { id: string; name: string; email: string; phone: string; address: string; isActive: boolean; }

export default function DeliveryBoysPage() {
  const [boys, setBoys] = useState<DeliveryBoy[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", password: "" });
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: DeliveryBoy[] }>("/delivery-boys");
      setBoys(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setToast("");
    try {
      await apiFetch("/delivery-boys", { method: "POST", body: JSON.stringify(form) });
      setModalOpen(false);
      setForm({ name: "", email: "", phone: "", address: "", password: "" });
      setToast("Delivery boy account created.");
      load();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Failed to create account");
    }
  }

  async function toggleStatus(b: DeliveryBoy) {
    await apiFetch(`/delivery-boys/${b.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !b.isActive }) });
    load();
  }

  return (
    <OwnerLayout title="Delivery Boys" subtitle="Owner-provisioned delivery staff (no public registration)">
      {toast && <div className="mb-4 rounded-lg bg-primary-container px-4 py-2 text-sm font-bold text-primary">{toast}</div>}
      <div className="mb-6 flex justify-end">
        <button onClick={() => setModalOpen(true)} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">+ Add Delivery Boy</button>
      </div>
      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading...</div>
        ) : boys.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No delivery boys added yet.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {boys.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-bold text-primary">{b.name}</td>
                  <td className="px-4 py-3 text-xs text-[#4B5563]">{b.phone} • {b.email}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(b)} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.isActive ? "bg-success-container text-[#14532D]" : "bg-warning-container text-[#78350F]"}`}>
                      {b.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">Add Delivery Boy</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="Phone (10-15 digits)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
              <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required type="password" minLength={8} placeholder="Password (min 8 chars)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
                <button type="submit" className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
