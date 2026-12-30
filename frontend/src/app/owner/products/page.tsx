"use client";

import React, { useCallback, useEffect, useState } from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { ProductImageUploader, type UploadedImageItem } from "@/components/shared/ProductImageUploader";
import { apiFetch } from "@/lib/api";

interface RefOption {
  _id: string;
  name: string;
  isActive: boolean;
}

interface ProductImage {
  url: string;
  alt?: string;
  isPrimary?: boolean;
}

interface VariantForm {
  name: string;
  sku: string;
  size: string;
  unit: "ml" | "litre" | "gram" | "kg" | "unit";
  mrp: string;
  sellingPrice: string;
  isActive: boolean;
}

interface ProductVariant {
  _id?: string;
  name: string;
  sku: string;
  size: number;
  unit: "ml" | "litre" | "gram" | "kg" | "unit";
  mrp: number;
  sellingPrice: number;
  discount: number;
  isActive: boolean;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  companyId: RefOption | string;
  categoryId: RefOption | string;
  brandName: string;
  description: string;
  oilGrade: string;
  images: ProductImage[];
  variants: ProductVariant[];
  mrp: number;
  sellingPrice: number;
  discount: number;
  isActive: boolean;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ListResponse<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

const EMPTY_VARIANT: VariantForm = {
  name: "",
  sku: "",
  size: "1",
  unit: "litre",
  mrp: "",
  sellingPrice: "",
  isActive: true,
};

const EMPTY_FORM = {
  name: "",
  sku: "",
  companyId: "",
  categoryId: "",
  oilGrade: "",
  description: "",
  imageUrl: "",
  mrp: "",
  sellingPrice: "",
  isActive: true,
};

function calcDiscount(mrp: string | number, sp: string | number): number {
  const m = Number(mrp) || 0;
  const s = Number(sp) || 0;
  if (m <= 0 || s >= m) return 0;
  return Math.round(((m - s) / m) * 10000) / 100;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [companies, setCompanies] = useState<RefOption[]>([]);
  const [categories, setCategories] = useState<RefOption[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 10, total: 0, totalPages: 1 });

  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [variants, setVariants] = useState<VariantForm[]>([]);
  const [saving, setSaving] = useState(false);

  const [viewing, setViewing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    Promise.all([
      apiFetch<ListResponse<RefOption>>("/companies?limit=100"),
      apiFetch<ListResponse<RefOption>>("/categories?limit=100"),
    ])
      .then(([compRes, catRes]) => {
        setCompanies(compRes.data);
        setCategories(catRes.data);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status: statusFilter,
      });
      if (search.trim()) params.set("search", search.trim());
      if (companyFilter) params.set("companyId", companyFilter);
      if (categoryFilter) params.set("categoryId", categoryFilter);
      const res = await apiFetch<ListResponse<Product>>(`/products?${params.toString()}`);
      setProducts(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [search, companyFilter, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchProducts(1);
  }, [fetchProducts]);

  function openAdd() {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      companyId: companies[0]?._id || "",
      categoryId: categories[0]?._id || "",
    });
    setImages([]);
    setVariants([]);
    setModalOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      companyId: typeof p.companyId === "object" ? p.companyId._id : p.companyId,
      categoryId: typeof p.categoryId === "object" ? p.categoryId._id : p.categoryId,
      oilGrade: p.oilGrade || "",
      description: p.description || "",
      imageUrl: p.images?.[0]?.url || "",
      mrp: String(p.mrp),
      sellingPrice: String(p.sellingPrice),
      isActive: p.isActive,
    });
    setImages(
      (p.images || []).map((img) => ({
        url: img.url,
        alt: img.alt,
        publicId: (img as { publicId?: string }).publicId,
        isPrimary: img.isPrimary,
      }))
    );
    setVariants(
      (p.variants || []).map((v) => ({
        name: v.name,
        sku: v.sku,
        size: String(v.size),
        unit: v.unit,
        mrp: String(v.mrp),
        sellingPrice: String(v.sellingPrice),
        isActive: v.isActive,
      }))
    );
    setModalOpen(true);
  }

  function addVariantRow() {
    setVariants((prev) => [...prev, { ...EMPTY_VARIANT }]);
  }

  function updateVariantRow(idx: number, patch: Partial<VariantForm>) {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, ...patch } : v)));
  }

  function removeVariantRow(idx: number) {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku.trim().toUpperCase(),
        companyId: form.companyId,
        categoryId: form.categoryId,
        oilGrade: form.oilGrade.trim(),
        description: form.description.trim(),
        images,
        mrp: Number(form.mrp),
        sellingPrice: Number(form.sellingPrice),
        isActive: form.isActive,
        variants: variants.map((v) => ({
          name: v.name.trim(),
          sku: v.sku.trim().toUpperCase(),
          size: Number(v.size),
          unit: v.unit,
          mrp: Number(v.mrp),
          sellingPrice: Number(v.sellingPrice),
          isActive: v.isActive,
        })),
      };

      if (editing) {
        await apiFetch(`/products/${editing._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("success", "Product updated successfully.");
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("success", "Product created successfully.");
      }
      setModalOpen(false);
      fetchProducts(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(p: Product) {
    try {
      await apiFetch(`/products/${p._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      showToast("success", `Product ${!p.isActive ? "activated" : "deactivated"}.`);
      fetchProducts(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/products/${deleteTarget._id}`, { method: "DELETE" });
      showToast("success", "Product deleted successfully.");
      setDeleteTarget(null);
      fetchProducts(pagination.page);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete product");
    }
  }

  return (
    <OwnerLayout title="Products & Variants" subtitle="Manage lubricant catalog, SKUs, pricing, and packaging variants">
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

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, SKU, brand..."
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none"
          />
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none"
          >
            <option value="">All Brands</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm focus:border-secondary focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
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
          + Add Product
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">Loading products...</div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-danger">{error}</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#4B5563]">
            No products found. Click &ldquo;+ Add Product&rdquo; to add your first lubricant product.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-outline-variant bg-[#F8FAFC] text-xs font-bold uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Brand / Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Variants</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {products.map((p) => {
                  const companyName = typeof p.companyId === "object" ? p.companyId.name : p.brandName;
                  const categoryName = typeof p.categoryId === "object" ? p.categoryId.name : "—";
                  const thumb = p.images?.[0]?.url;
                  return (
                    <tr key={p._id} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img src={thumb} alt={p.name} className="h-10 w-10 rounded-lg border border-outline-variant object-cover bg-white" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container font-mono text-xs font-semibold text-primary">
                              {p.sku.slice(0, 3)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-primary">{p.name}</p>
                            <p className="font-mono text-xs text-[#4B5563]">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-bold text-[#111827]">{companyName}</p>
                        <p className="text-[#4B5563]">{categoryName}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <p className="font-semibold text-primary">₹{p.sellingPrice.toLocaleString("en-IN")}</p>
                        {p.discount > 0 && (
                          <p className="text-[#4B5563]">
                            <span className="line-through">₹{p.mrp.toLocaleString("en-IN")}</span>{" "}
                            <span className="font-bold text-accent">-{p.discount}%</span>
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-secondary-container px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                          {p.variants?.length || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleStatus(p)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            p.isActive
                              ? "bg-success-container text-[#14532D]"
                              : "bg-warning-container text-[#78350F]"
                          }`}
                        >
                          {p.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => setViewing(p)}
                            className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs font-bold text-secondary hover:bg-[#F8FAFC]"
                          >
                            View
                          </button>
                          <button
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-outline-variant px-2.5 py-1 text-xs font-bold text-primary hover:bg-[#F8FAFC]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            className="rounded-lg border border-danger/30 px-2.5 py-1 text-xs font-bold text-danger hover:bg-danger-container"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-outline-variant px-4 py-3 text-xs text-[#4B5563]">
            <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</span>
            <div className="flex gap-2">
              <button disabled={pagination.page <= 1} onClick={() => fetchProducts(pagination.page - 1)} className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50">Prev</button>
              <button disabled={pagination.page >= pagination.totalPages} onClick={() => fetchProducts(pagination.page + 1)} className="rounded border border-outline-variant px-2.5 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h2 className="font-display text-lg font-bold text-primary">
              {editing ? "Edit Product" : "Add Product"}
            </h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Product SKU *</label>
                  <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Company / Brand *</label>
                  <select required value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm">
                    <option value="">Select Company</option>
                    {companies.map((c) => (<option key={c._id} value={c._id}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Category *</label>
                  <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm">
                    <option value="">Select Category</option>
                    {categories.map((c) => (<option key={c._id} value={c._id}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">MRP (₹) *</label>
                  <input required type="number" min="0" step="0.01" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Selling Price (₹) *{" "}
                    {calcDiscount(form.mrp, form.sellingPrice) > 0 && (
                      <span className="text-accent">({calcDiscount(form.mrp, form.sellingPrice)}% off)</span>
                    )}
                  </label>
                  <input required type="number" min="0" step="0.01" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111827]">Oil Grade (optional)</label>
                  <input value={form.oilGrade} onChange={(e) => setForm({ ...form, oilGrade: e.target.value })} placeholder="5W-30" className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
                </div>
              </div>

              <ProductImageUploader images={images} onChange={setImages} folder="products" />

              <div>
                <label className="block text-xs font-bold text-[#111827]">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </div>

              {/* Variants Section */}
              <div className="rounded-xl border border-outline-variant bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-primary">Packaging Variants</h3>
                  <button type="button" onClick={addVariantRow} className="rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-white">
                    + Add Variant
                  </button>
                </div>

                {variants.length === 0 ? (
                  <p className="mt-2 text-xs text-[#4B5563]">No variants added. Add packaging sizes like 1L, 3L, 3.5L, 5L if needed.</p>
                ) : (
                  <div className="mt-3 space-y-3">
                    {variants.map((v, idx) => (
                      <div key={idx} className="grid gap-2 rounded-lg border border-outline-variant bg-white p-3 sm:grid-cols-6">
                        <input required placeholder="Variant name" value={v.name} onChange={(e) => updateVariantRow(idx, { name: e.target.value })} className="rounded border border-outline-variant px-2 py-1 text-xs sm:col-span-2" />
                        <input required placeholder="SKU" value={v.sku} onChange={(e) => updateVariantRow(idx, { sku: e.target.value })} className="rounded border border-outline-variant px-2 py-1 font-mono text-xs uppercase" />
                        <div className="flex gap-1">
                          <input required type="number" step="0.01" min="0.01" placeholder="Size" value={v.size} onChange={(e) => updateVariantRow(idx, { size: e.target.value })} className="w-14 rounded border border-outline-variant px-2 py-1 font-mono text-xs" />
                          <select value={v.unit} onChange={(e) => updateVariantRow(idx, { unit: e.target.value as VariantForm["unit"] })} className="rounded border border-outline-variant px-1 py-1 text-xs">
                            <option value="ml">ml</option>
                            <option value="litre">litre</option>
                            <option value="gram">gram</option>
                            <option value="kg">kg</option>
                            <option value="unit">unit</option>
                          </select>
                        </div>
                        <input required type="number" step="0.01" min="0" placeholder="MRP" value={v.mrp} onChange={(e) => updateVariantRow(idx, { mrp: e.target.value })} className="rounded border border-outline-variant px-2 py-1 font-mono text-xs" />
                        <div className="flex gap-1">
                          <input required type="number" step="0.01" min="0" placeholder="Price" value={v.sellingPrice} onChange={(e) => updateVariantRow(idx, { sellingPrice: e.target.value })} className="w-full rounded border border-outline-variant px-2 py-1 font-mono text-xs" />
                          <button type="button" onClick={() => removeVariantRow(idx)} className="rounded border border-danger/30 px-2 text-xs font-bold text-danger">×</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <span>Active</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 text-sm font-bold text-[#4B5563]">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
                  {saving ? "Saving..." : editing ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h3 className="font-display text-lg font-bold text-primary">{viewing.name}</h3>
            <p className="font-mono text-xs text-[#4B5563]">SKU: {viewing.sku} • Slug: {viewing.slug}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-[#4B5563]">Brand:</span> <strong>{typeof viewing.companyId === "object" ? viewing.companyId.name : viewing.brandName}</strong></div>
              <div><span className="text-[#4B5563]">Category:</span> <strong>{typeof viewing.categoryId === "object" ? viewing.categoryId.name : "—"}</strong></div>
              <div><span className="text-[#4B5563]">MRP:</span> <strong className="font-mono">₹{viewing.mrp}</strong></div>
              <div><span className="text-[#4B5563]">Selling Price:</span> <strong className="font-mono text-primary">₹{viewing.sellingPrice}</strong> {viewing.discount > 0 && <span className="text-xs font-bold text-accent">(-{viewing.discount}%)</span>}</div>
            </div>
            {viewing.description && <p className="mt-3 text-sm text-[#4B5563]">{viewing.description}</p>}
            {viewing.variants?.length > 0 && (
              <div className="mt-4">
                <h4 className="font-display text-sm font-bold text-primary">Variants ({viewing.variants.length})</h4>
                <div className="mt-2 divide-y divide-outline-variant rounded-lg border border-outline-variant">
                  {viewing.variants.map((v, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 text-xs">
                      <div>
                        <p className="font-bold text-[#111827]">{v.name} ({v.size} {v.unit})</p>
                        <p className="font-mono text-[#4B5563]">{v.sku}</p>
                      </div>
                      <span className="font-mono font-semibold text-primary">₹{v.sellingPrice}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-5 flex justify-end">
              <button onClick={() => setViewing(null)} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-outline-variant bg-white p-6 shadow-md">
            <h3 className="font-display text-lg font-bold text-primary">Delete Product</h3>
            <p className="mt-2 text-sm text-[#4B5563]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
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
