"use client";

import React, { useCallback, useEffect, useState } from "react";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface Address { _id: string; label: string; name: string; phone: string; street: string; city: string; state: string; pinCode: string; }

export default function ProfilePage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState({ label: "Home", name: "", phone: "", street: "", city: "", state: "", pinCode: "" });

  const loadAddresses = useCallback(async () => {
    const res = await apiFetch<{ data: Address[] }>("/addresses");
    setAddresses(res.data);
  }, []);

  useEffect(() => { loadAddresses(); }, [loadAddresses]);

  async function addAddress(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch("/addresses", { method: "POST", body: JSON.stringify(form) });
    setForm({ label: "Home", name: "", phone: "", street: "", city: "", state: "", pinCode: "" });
    loadAddresses();
  }

  async function deleteAddress(id: string) {
    await apiFetch(`/addresses/${id}`, { method: "DELETE" });
    loadAddresses();
  }

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 lg:px-8">
          <div className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <h1 className="font-display text-xl font-bold text-primary">My Profile</h1>
            <p className="mt-2 text-sm text-[#4B5563]"><strong>Name:</strong> {user?.name}</p>
            <p className="text-sm text-[#4B5563]"><strong>Email:</strong> {user?.email}</p>
            <p className="text-sm text-[#4B5563]"><strong>Phone:</strong> {user?.phone || "—"}</p>
          </div>

          <div className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-primary">Saved Addresses</h2>
            <div className="mt-3 space-y-2">
              {addresses.map((a) => (
                <div key={a._id} className="flex items-start justify-between rounded-lg border border-outline-variant p-3 text-sm">
                  <div>
                    <p className="font-bold text-primary">{a.label} — {a.name}</p>
                    <p className="text-xs text-[#4B5563]">{a.street}, {a.city}, {a.state} - {a.pinCode}</p>
                  </div>
                  <button onClick={() => deleteAddress(a._id)} className="text-xs font-bold text-danger">Delete</button>
                </div>
              ))}
            </div>
            <form onSubmit={addAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
              <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="Street" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm sm:col-span-2" />
              <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="PIN Code" value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">+ Save Address</button>
            </form>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
