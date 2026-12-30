"use client";

import React from "react";
import { DeliveryLayout } from "@/components/layout/DeliveryLayout";
import { useAuth } from "@/context/AuthContext";

export default function DeliveryProfilePage() {
  const { user } = useAuth();
  return (
    <DeliveryLayout title="My Profile">
      <div className="space-y-2 rounded-xl border border-outline-variant bg-white p-5 text-sm shadow-sm">
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Phone:</strong> {user?.phone || "—"}</p>
        <p><strong>Role:</strong> {user?.role}</p>
      </div>
    </DeliveryLayout>
  );
}
