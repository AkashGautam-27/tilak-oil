"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface Category {
  _id: string;
  name: string;
  imageUrl: string;
  description: string;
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
  data: Category[];
  pagination: Pagination;
}

const EMPTY_FORM = {
  name: "",
  imageUrl: "",
  description: "",
  isActive: true,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCategories = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status: statusFilter,
      });
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<ListResponse>(`/categories?${params.toString()}`);
      setCategories(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchCategories(1);
  }, [fetchCategories]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setForm({
      name: cat.name,
      imageUrl: cat.imageUrl || "",
      description: cat.description || "",
      isActive: cat.isActive,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      showToast("error", "Category name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/categories/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        showToast("success", "Category updated successfully.");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(form),
        });
        showToast("success", "Category created successfully.");
      }
      setModalOpen(false);
      fetchCategories(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(cat: Category) {
    try {
      await apiFetch(`/categories/${cat._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      showToast("success", `Category ${!cat.isActive ? "activated" : "deactivated"}.`);
      fetchCategories(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/categories/${deleteTarget._id}`, { method: "DELETE" });
      showToast("success", "Category deleted successfully.");
      setDeleteTarget(null);
      fetchCategories(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete category");
    }
  }

  return (
    <OwnerLayout title="Product Categories" subtitle="Organize engine oil, gear oil, brake oil, coolant, and more">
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
            placeholder="Search categories..."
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
          + Add Category
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading categories...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-danger">{error}</div>
        ) : categories.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">
            No categories found. Click &ldquo;+ Add Category&rdquo; to create your first category.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {cat.imageUrl ? (
                          <img
                            src={cat.imageUrl}
                            alt={cat.name}
                            className="h-9 w-9 rounded-lg border border-outline-variant object-cover bg-white"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary-container font-mono text-xs font-semibold text-primary">
                            {cat.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <span className="font-bold text-primary">{cat.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4B5563]">
                      {cat.description || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleStatus(cat)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          cat.isActive
                            ? "bg-success-container text-[#14532D]"
                            : "bg-warning-container text-[#78350F]"
                        }`}
                      >
                        {cat.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openEdit(cat)}
                          className="rounded-lg border border-outline-variant px-3 py-1 text-xs font-bold text-primary hover:bg-[#F8FAFC]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(cat)}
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
                onClick={() => fetchCategories(pagination.page - 1)}
                className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50"
              >
                Prev
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchCategories(pagination.page + 1)}
                className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">
              {editing ? "Edit Category" : "Add Category"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#111827]">Category Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#111827]">Image URL</label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#111827]">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm focus:border-secondary focus:outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Active</span>
              </label>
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
                  disabled={saving}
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
            <h3 className="font-display text-lg font-bold text-primary">Delete Category</h3>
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
