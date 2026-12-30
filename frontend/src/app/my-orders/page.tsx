"use client";

import React from "react";
import Link from "next/link";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function MyOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
          <h1 className="mb-4 font-display text-2xl font-bold text-primary">My Orders</h1>
          <div className="rounded-xl border border-outline-variant bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-[#4B5563]">
              Order placement and tracking will be activated in Phase 8 alongside the payment gateway.
            </p>
            <Link href="/products" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2 text-sm font-bold text-white">
              Continue Shopping
            </Link>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
