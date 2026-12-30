"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

const LINKS = [
  { href: "/delivery/dashboard", label: "Dashboard" },
  { href: "/delivery/orders", label: "Orders" },
  { href: "/delivery/profile", label: "Profile" },
];

export function DeliveryLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["delivery_boy"]}>
      <div className="mx-auto min-h-screen max-w-md bg-canvas pb-20 shadow-sm">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-primary px-4 text-white">
          <span className="font-display text-lg font-bold">{title}</span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationBell />
            <button
              onClick={async () => { await logout(); router.replace("/login"); }}
              className="rounded border border-white/25 px-2.5 py-1 text-xs font-bold"
            >
              Logout
            </button>
          </div>
        </header>
        <main className="p-4">{children}</main>
        <nav className="fixed bottom-0 left-1/2 flex w-full max-w-md -translate-x-1/2 border-t border-outline-variant bg-white">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex-1 py-3 text-center text-xs font-bold ${pathname === l.href ? "text-secondary" : "text-[#4B5563]"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </ProtectedRoute>
  );
}
