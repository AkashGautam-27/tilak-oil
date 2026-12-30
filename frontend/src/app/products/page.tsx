"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface Product {
  _id: string;
  name: string;
  slug: string;
  brandName: string;
  oilGrade?: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  images: { url: string }[];
}

function CatalogContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const companyId = searchParams.get("companyId") || "";
  const categoryId = searchParams.get("categoryId") || "";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "12", sort });
      if (search.trim()) params.set("search", search.trim());
      if (companyId) params.set("companyId", companyId);
      if (categoryId) params.set("categoryId", categoryId);
      const res = await apiFetch<{ data: Product[]; pagination: { totalPages: number } }>(`/catalog/products?${params.toString()}`);
      setProducts(res.data);
      setTotalPages(res.pagination.totalPages);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, companyId, categoryId]);

  useEffect(() => { load(); }, [load]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-primary">Product Catalog</h1>
        <div className="flex flex-wrap gap-2">
          <input type="search" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} placeholder="Filter by name, grade..." className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm">
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A–Z</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-sm text-[#4B5563]">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-white p-12 text-center text-sm text-[#4B5563]">No products match your search.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <Link key={p._id} href={`/products/${p.slug}`} className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm hover:border-secondary">
              <div className="flex h-44 items-center justify-center bg-[#F8FAFC]">
                {p.images?.[0]?.url ? (
                  <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-mono text-xs text-[#4B5563]">No Image</span>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs font-bold uppercase text-secondary">{p.brandName}</p>
                <h2 className="mt-1 line-clamp-2 font-display text-sm font-bold text-primary">{p.name}</h2>
                {p.oilGrade && <p className="mt-1 font-mono text-[11px] text-[#4B5563]">{p.oilGrade}</p>}
                <div className="mt-2 flex items-baseline gap-2 font-mono">
                  <span className="font-bold text-primary">₹{p.sellingPrice.toLocaleString("en-IN")}</span>
                  {p.discount > 0 && <span className="text-xs font-bold text-accent">-{p.discount}%</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-outline-variant bg-white px-4 py-1.5 disabled:opacity-50">Prev</button>
          <span className="font-mono text-xs text-[#4B5563]">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-outline-variant bg-white px-4 py-1.5 disabled:opacity-50">Next</button>
        </div>
      )}
    </main>
  );
}

export default function ProductsCatalogPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <StoreHeader />
      <Suspense fallback={<div className="p-12 text-center text-sm text-[#4B5563]">Loading catalog...</div>}>
        <CatalogContent />
      </Suspense>
    </div>
  );
}
