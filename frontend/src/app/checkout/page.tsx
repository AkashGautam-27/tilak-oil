"use client";

import React, { useState } from "react";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function CheckoutPage() {
  const { user } = useAuth();
  const [address, setAddress] = useState({ name: user?.name || "", phone: user?.phone || "", street: "", city: "", state: "", pinCode: "" });
  const [notice, setNotice] = useState("");

  function handleValidate(e: React.FormEvent) {
    e.preventDefault();
    setNotice("Delivery details validated. Online payment gateway & order confirmation will be activated in Phase 8.");
  }

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">Checkout</h1>
          {notice && <div className="mb-4 rounded-lg border border-secondary/30 bg-primary-container px-4 py-3 text-sm text-primary">{notice}</div>}
          <form onSubmit={handleValidate} className="space-y-4 rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <input required placeholder="Full Name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="Phone Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
            </div>
            <input required placeholder="Street / Area Address" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <div className="grid gap-4 sm:grid-cols-3">
              <input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              <input required placeholder="PIN Code" value={address.pinCode} onChange={(e) => setAddress({ ...address, pinCode: e.target.value })} className="rounded-lg border border-outline-variant px-3 py-2 font-mono text-sm" />
            </div>
            <p className="rounded-lg bg-warning-container px-3 py-2 text-xs text-[#78350F]">
              Payment gateway integration (Razorpay / COD order creation) is scheduled for Phase 8.
            </p>
            <button type="submit" className="w-full rounded-lg bg-primary py-2.5 text-sm font-bold text-white">
              Validate Delivery Details
            </button>
          </form>
        </main>
      </div>
    </ProtectedRoute>
  );
}
