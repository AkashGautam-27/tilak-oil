"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface CustomerRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  authProvider: string;
  isActive: boolean;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

interface CustomerDetail {
  customer: CustomerRow;
  addresses: { _id: string; label: string; street: string; city: string; state: string; pinCode: string }[];
  orders: { _id: string; orderNumber: string; status: string; grandTotal: number; createdAt: string }[];
}

export default function OwnerCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<CustomerDetail | null>(null);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50", status: statusFilter });
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<{ data: CustomerRow[] }>(`/customers?${params.toString()}`);
      setCustomers(res.data);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function viewDetails(id: string) {
    const res = await apiFetch<{ data: CustomerDetail }>(`/customers/${id}`);
    setDetail(res.data);
  }

  async function toggleStatus(c: CustomerRow) {
    await apiFetch(`/customers/${c._id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    setToast(`Customer ${!c.isActive ? "activated" : "deactivated"}.`);
    load();
  }

  return (
    <OwnerLayout title="Customers" subtitle="View registered customer details, order history, and account status">
      {toast && (
        <div className="mb-4 rounded-lg bg-primary-container px-4 py-2 text-sm font-bold text-primary">
          {toast}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or phone..."
          className="w-full max-w-sm rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <p className="font-bold text-primary">{c.name}</p>
                      <p className="text-xs text-[#4B5563]">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#4B5563]">{c.phone || "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold">{c.orderCount}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-primary">
                      ₹{c.totalSpent.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(c)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          c.isActive
                            ? "bg-success-container text-[#14532D]"
                            : "bg-warning-container text-[#78350F]"
                        }`}
                      >
                        {c.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => viewDetails(c._id)}
                        className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-bold text-secondary hover:bg-[#F8FAFC]"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">{detail.customer.name}</h2>
            <p className="text-xs text-[#4B5563]">
              {detail.customer.email} • {detail.customer.phone || "No phone"} •{" "}
              <span className="uppercase">{detail.customer.authProvider}</span>
            </p>

            <h3 className="mt-4 font-display text-sm font-bold text-primary">
              Saved Addresses ({detail.addresses.length})
            </h3>
            {detail.addresses.length === 0 ? (
              <p className="mt-1 text-xs text-[#4B5563]">No saved addresses.</p>
            ) : (
              <div className="mt-2 space-y-2 text-xs">
                {detail.addresses.map((a) => (
                  <div key={a._id} className="rounded-lg border border-outline-variant p-2">
                    <strong>{a.label}:</strong> {a.street}, {a.city}, {a.state} - {a.pinCode}
                  </div>
                ))}
              </div>
            )}

            <h3 className="mt-4 font-display text-sm font-bold text-primary">
              Recent Orders ({detail.orders.length})
            </h3>
            {detail.orders.length === 0 ? (
              <p className="mt-1 text-xs text-[#4B5563]">No orders placed yet.</p>
            ) : (
              <div className="mt-2 divide-y divide-outline-variant rounded-lg border border-outline-variant text-xs">
                {detail.orders.map((o) => (
                  <div key={o._id} className="flex justify-between px-3 py-2">
                    <span className="font-mono font-bold text-primary">{o.orderNumber}</span>
                    <span>{o.status}</span>
                    <span className="font-mono font-bold">₹{o.grandTotal.toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setDetail(null)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
