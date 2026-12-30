"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { apiFetch } from "@/lib/api";

interface Brand { _id: string; name: string; logoUrl?: string; }
interface Category { _id: string; name: string; imageUrl?: string; }
interface Product {
  _id: string;
  name: string;
  slug: string;
  brandName: string;
  mrp: number;
  sellingPrice: number;
  discount: number;
  images: { url: string }[];
}

export default function HomePage() {
  const [data, setData] = useState<{ companies: Brand[]; categories: Category[]; featuredProducts: Product[] }>({
    companies: [],
    categories: [],
    featuredProducts: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ data: { companies: Brand[]; categories: Category[]; featuredProducts: Product[] } }>("/catalog/home")
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <StoreHeader />

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-8 lg:px-8">
        {/* Hero */}
        <section className="rounded-2xl bg-primary px-6 py-12 text-white shadow-sm md:px-12">
          <p className="font-mono text-xs uppercase tracking-wider text-orange-300">Precision Automotive Lubricants</p>
          <h1 className="mt-2 max-w-2xl font-display text-3xl font-bold leading-tight md:text-4xl">
            Genuine Engine Oils, Coolants &amp; Industrial Lubricants
          </h1>
          <p className="mt-3 max-w-xl text-sm text-white/80">
            Browse OEM-grade products from top automotive brands with transparent pricing and verified packaging variants.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/products" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent/90">
              Browse Catalog
            </Link>
            <Link href="/register" className="rounded-lg border border-white/30 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10">
              Create Customer Account
            </Link>
          </div>
        </section>

        {/* Brands */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-primary">Featured Brands</h2>
            <Link href="/products" className="text-sm font-bold text-secondary">View All →</Link>
          </div>
          {loading ? (
            <p className="text-sm text-[#4B5563]">Loading brands...</p>
          ) : data.companies.length === 0 ? (
            <p className="rounded-xl border border-outline-variant bg-white p-6 text-sm text-[#4B5563]">No active brands published yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
              {data.companies.map((c) => (
                <Link key={c._id} href={`/products?companyId=${c._id}`} className="flex flex-col items-center justify-center rounded-xl border border-outline-variant bg-white p-4 text-center shadow-sm hover:border-secondary">
                  {c.logoUrl ? (
                    <img src={c.logoUrl} alt={c.name} className="h-10 object-contain" />
                  ) : (
                    <span className="font-display text-sm font-bold text-primary">{c.name}</span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Categories */}
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-primary">Shop by Category</h2>
          {data.categories.length === 0 ? (
            <p className="rounded-xl border border-outline-variant bg-white p-6 text-sm text-[#4B5563]">No active categories published yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {data.categories.map((cat) => (
                <Link key={cat._id} href={`/products?categoryId=${cat._id}`} className="rounded-xl border border-outline-variant bg-white p-4 text-center font-bold text-primary shadow-sm hover:border-secondary">
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Featured Products */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-primary">Featured Products</h2>
            <Link href="/products" className="text-sm font-bold text-secondary">Browse All →</Link>
          </div>
          {data.featuredProducts.length === 0 ? (
            <p className="rounded-xl border border-outline-variant bg-white p-6 text-sm text-[#4B5563]">No active products available yet.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {data.featuredProducts.map((p) => (
                <Link key={p._id} href={`/products/${p.slug}`} className="overflow-hidden rounded-xl border border-outline-variant bg-white shadow-sm transition-colors hover:border-secondary">
                  <div className="flex h-44 items-center justify-center bg-[#F8FAFC]">
                    {p.images?.[0]?.url ? (
                      <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-mono text-xs text-[#4B5563]">No Image</span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-bold uppercase text-secondary">{p.brandName}</p>
                    <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-primary">{p.name}</h3>
                    <div className="mt-2 flex items-baseline gap-2 font-mono">
                      <span className="text-base font-bold text-primary">₹{p.sellingPrice.toLocaleString("en-IN")}</span>
                      {p.discount > 0 && (
                        <>
                          <span className="text-xs text-[#4B5563] line-through">₹{p.mrp.toLocaleString("en-IN")}</span>
                          <span className="text-xs font-bold text-accent">-{p.discount}%</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-12 border-t border-outline-variant bg-white py-6 text-center text-xs text-[#4B5563]">
        © {new Date().getFullYear()} Tilak Oil. All rights reserved.
      </footer>
    </div>
  );
}
