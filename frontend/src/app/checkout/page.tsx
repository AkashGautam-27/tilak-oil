"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [address, setAddress] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    street: "",
    city: "",
    state: "",
    pinCode: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("cod");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{ data: { _id: string; orderNumber: string } }>("/orders", {
        method: "POST",
        body: JSON.stringify({ deliveryAddress: address, paymentMethod }),
      });

      if (paymentMethod === "razorpay") {
        // Prepare Razorpay order on backend (requires RAZORPAY_* keys in backend/.env)
        await apiFetch("/payments/razorpay/create-order", {
          method: "POST",
          body: JSON.stringify({ orderId: res.data._id }),
        });
      }

      router.replace("/my-orders");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["customer"]}>
      <div className="min-h-screen bg-canvas">
        <StoreHeader />
        <main className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
          <h1 className="mb-6 font-display text-2xl font-bold text-primary">Checkout</h1>
          {error && (
            <div className="mb-4 rounded-lg border border-danger/30 bg-danger-container px-4 py-3 text-sm text-[#93000B]">
              {error}
            </div>
          )}
          <form onSubmit={handlePlaceOrder} className="space-y-4 rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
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

            <div className="rounded-lg border border-outline-variant bg-[#F8FAFC] p-4">
              <p className="mb-2 text-xs font-bold uppercase text-[#4B5563]">Payment Method</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
                  <span>Cash on Delivery (COD)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} />
                  <span>Online Payment (Razorpay)</span>
                </label>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-accent py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {submitting ? "Placing Order..." : paymentMethod === "cod" ? "Place COD Order" : "Proceed to Razorpay"}
            </button>
          </form>
        </main>
      </div>
    </ProtectedRoute>
  );
}
