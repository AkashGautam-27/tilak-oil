"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

interface Company {
  _id: string;
  name: string;
  logoUrl: string;
  isActive: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ListResponse {
  success: boolean;
  data: Company[];
  pagination: Pagination;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoPublicId, setLogoPublicId] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCompanies = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          status: statusFilter,
        });
        if (search.trim()) params.set("search", search.trim());
        const res = await apiFetch<ListResponse>(`/companies?${params.toString()}`);
        setCompanies(res.data);
        setPagination(res.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load companies");
      } finally {
        setLoading(false);
      }
    },
    [search, statusFilter]
  );

  useEffect(() => {
    fetchCompanies(1);
  }, [fetchCompanies]);

  function openAdd() {
    setEditing(null);
    setName("");
    setLogoUrl("");
    setLogoPublicId("");
    setModalOpen(true);
  }

  function openEdit(company: Company) {
    setEditing(company);
    setName(company.name);
    setLogoUrl(company.logoUrl || "");
    setLogoPublicId("");
    setModalOpen(true);
  }

  async function handleLogoFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      showToast("error", "Only JPEG, PNG, and WEBP logo images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Logo image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append("folder", "companies");
      formData.append("image", file);

      const res = await fetch(`${API_BASE_URL}/uploads/image`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.message || "Failed to upload logo image");
      }

      setLogoUrl(json.data.url);
      setLogoPublicId(json.data.publicId || "");
      showToast("success", "Logo uploaded successfully.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast("error", "Company name must be at least 2 characters.");
      return;
    }
    if (!logoUrl.trim()) {
      showToast("error", "Please upload a company logo image.");
      return;
    }

    setSaving(true);
    try {
      const payload: { name: string; logoUrl?: string; logoPublicId?: string } = {
        name: name.trim(),
      };
      if (!editing || logoPublicId) {
        payload.logoUrl = logoUrl.trim();
        payload.logoPublicId = logoPublicId;
      }

      if (editing) {
        await apiFetch(`/companies/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("success", "Company updated successfully.");
      } else {
        await apiFetch("/companies", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("success", "Company created successfully.");
      }
      setModalOpen(false);
      fetchCompanies(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save company");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(company: Company) {
    try {
      await apiFetch(`/companies/${company._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !company.isActive }),
      });
      showToast("success", `Company ${!company.isActive ? "activated" : "deactivated"}.`);
      fetchCompanies(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/companies/${deleteTarget._id}`, { method: "DELETE" });
      showToast("success", "Company deleted successfully.");
      setDeleteTarget(null);
      fetchCompanies(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete company");
    }
  }

  return (
    <OwnerLayout title="Companies & Brands" subtitle="Manage automobile oil companies and brand logos">
      {toast && (
        <div
          className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
            toast.type === "success"
              ? "border-success/30 bg-success-container text-[#14532D]"
              : "border-danger/30 bg-danger-container text-[#93000B]"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            className="w-full max-w-sm rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <button
          onClick={openAdd}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary/90"
        >
          + Add Company
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading companies...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-danger">{error}</div>
        ) : companies.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">
            No companies found. Click &ldquo;+ Add Company&rdquo; to create your first brand.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Logo</th>
                  <th className="px-4 py-3">Company Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      {c.logoUrl ? (
                        <img
                          src={c.logoUrl}
                          alt={c.name}
                          className="h-10 w-10 rounded-lg border border-outline-variant bg-white object-contain p-1"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container font-mono text-xs font-semibold text-primary">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-primary">{c.name}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleStatus(c)}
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
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openEdit(c)}
                          className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-bold text-primary hover:bg-[#F8FAFC]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(c)}
                          className="rounded-lg border border-danger/30 px-3 py-1 text-xs font-bold text-danger hover:bg-danger-container"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-outline-variant px-4 py-3 text-xs text-[#4B5563]">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="flex gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchCompanies(pagination.page - 1)}
                className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50"
              >
                Prev
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchCompanies(pagination.page + 1)}
                className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal — Only Company Name & Logo Image */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">
              {editing ? "Edit Company" : "Add Company"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#111827]">
                  Company Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Castrol"
                  className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm focus:border-secondary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#111827]">
                  Company Logo Image <span className="text-danger">*</span>
                </label>
                <div className="mt-2 flex items-center gap-4">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      className="h-16 w-16 rounded-xl border border-outline-variant bg-white object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-outline-variant bg-[#F8FAFC] text-[10px] text-[#4B5563]">
                      No logo
                    </div>
                  )}
                  <label className="cursor-pointer rounded-lg bg-secondary px-3 py-2 text-xs font-bold text-white hover:bg-secondary/90">
                    {uploadingLogo
                      ? "Uploading..."
                      : logoUrl
                      ? "Replace Logo"
                      : "Upload Logo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingLogo}
                      onChange={handleLogoFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="mt-1 text-xs text-[#4B5563]">JPEG, PNG, or WEBP • Max 5 MB</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingLogo}
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                >
                  {saving ? "Saving..." : editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h3 className="font-display text-lg font-bold text-primary">Delete Company</h3>
            <p className="mt-2 text-sm text-[#4B5563]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded-lg bg-danger px-4 py-2 text-sm font-bold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
