"use client";

import React from "react";
import Link from "next/link";
import { OwnerLayout } from "@/components/layout/OwnerLayout";

export default function OwnerHomePage() {
  return (
    <OwnerLayout
      title="Owner Admin"
      subtitle="Phase 4 — Companies, Categories & Product Management"
    >
      <div className="grid gap-6 md:grid-cols-3">
        <Link
          href="/owner/companies"
          className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm transition-colors hover:border-secondary"
        >
          <h2 className="font-display text-lg font-semibold text-primary">
            Companies &amp; Brands
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Add, edit, search, activate/deactivate, or remove automobile oil companies and brands.
          </p>
          <span className="mt-4 inline-block text-sm font-bold text-secondary">
            Manage Companies →
          </span>
        </Link>

        <Link
          href="/owner/categories"
          className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm transition-colors hover:border-secondary"
        >
          <h2 className="font-display text-lg font-semibold text-primary">
            Product Categories
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Organize lubricant categories such as Engine Oil, Gear Oil, Brake Oil, Coolant, and Grease.
          </p>
          <span className="mt-4 inline-block text-sm font-bold text-secondary">
            Manage Categories →
          </span>
        </Link>

        <Link
          href="/owner/products"
          className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm transition-colors hover:border-secondary"
        >
          <h2 className="font-display text-lg font-semibold text-primary">
            Products &amp; Variants
          </h2>
          <p className="mt-2 text-sm text-[#4B5563]">
            Create products, manage packaging size variants, pricing, discounts, and images.
          </p>
          <span className="mt-4 inline-block text-sm font-bold text-secondary">
            Manage Products →
          </span>
        </Link>
      </div>
    </OwnerLayout>
  );
}
