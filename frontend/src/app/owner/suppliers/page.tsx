"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface Supplier {
  _id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  gstNumber: string;
  notes: string;
  isActive: boolean;
}

interface Pagination { page: number; limit: number; total: number; totalPages: number; }
interface ListResponse { success: boolean; data: Supplier[]; pagination: Pagination; }

const EMPTY_FORM = {
  name: "",
  companyName: "",
  email: "",
  phone: "",
  address: "",
  gstNumber: "",
  notes: "",
  isActive: true,
};

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchSuppliers = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10", status: statusFilter });
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<ListResponse>(`/suppliers?${params.toString()}`);
      setSuppliers(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => { fetchSuppliers(1); }, [fetchSuppliers]);

  function openAdd() { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); }
  function openEdit(s: Supplier) {
    setEditing(s);
    setForm({
      name: s.name,
      companyName: s.companyName,
      email: s.email || "",
      phone: s.phone,
      address: s.address || "",
      gstNumber: s.gstNumber || "",
      notes: s.notes || "",
      isActive: s.isActive,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/suppliers/${editing._id}`, { method: "PUT", body: JSON.stringify(form) });
        showToast("success", "Supplier updated.");
      } else {
        await apiFetch("/suppliers", { method: "POST", body: JSON.stringify(form) });
        showToast("success", "Supplier created.");
      }
      setModalOpen(false);
      fetchSuppliers(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save supplier");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(s: Supplier) {
    try {
      await apiFetch(`/suppliers/${s._id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !s.isActive }) });
      showToast("success", `Supplier ${!s.isActive ? "activated" : "deactivated"}.`);
      fetchSuppliers(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/suppliers/${deleteTarget._id}`, { method: "DELETE" });
      showToast("success", "Supplier deleted.");
      setDeleteTarget(null);
      fetchSuppliers(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete supplier");
    }
  }

  return (
    <OwnerLayout title="Suppliers" subtitle="Manage lubricant distributors and purchase suppliers">
      {toast && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${toast.type === "success" ? "border-success/30 bg-success-container text-[#14532D]" : "border-danger/30 bg-danger-container text-[#93000B]"}`}>
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search supplier, company, phone..." className="w-full max-w-sm rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm" />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button onClick={openAdd} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">+ Add Supplier</button>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading suppliers...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-danger">{error}</div>
        ) : suppliers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No suppliers found. Click &ldquo;+ Add Supplier&rdquo; to add one.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Supplier / Company</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">GSTIN</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {suppliers.map((s) => (
                  <tr key={s._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-primary">{s.name}</p>
                      <p className="text-xs text-[#4B5563]">{s.companyName}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4B5563]">
                      <p className="font-mono">{s.phone}</p>
                      {s.email && <p>{s.email}</p>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#4B5563]">{s.gstNumber || "—"}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggle(s)} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${s.isActive ? "bg-success-container text-[#14532D]" : "bg-warning-container text-[#78350F]"}`}>
                        {s.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEdit(s)} className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-bold text-primary">Edit</button>
                        <button onClick={() => setDeleteTarget(s)} className="rounded-lg border border-danger/30 px-3 py-1 text-xs font-bold text-danger">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">{editing ? "Edit Supplier" : "Add Supplier"}</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Supplier Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
                <input required placeholder="Company Name *" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
                <input required placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
                <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </div>
              <input placeholder="GSTIN (optional)" value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm uppercase" />
              <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <textarea rows={2} placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h3 className="font-display text-lg font-bold text-primary">Delete Supplier</h3>
            <p className="mt-2 text-sm text-[#4B5563]">Delete <strong>{deleteTarget.name}</strong>?</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
              <button onClick={handleDelete} className="rounded-lg bg-danger px-4 py-2 text-sm font-bold text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
