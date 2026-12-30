"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
  { href: "/owner/dashboard", label: "Dashboard" },
  { href: "/owner", label: "Overview" },
  { href: "/owner/companies", label: "Companies / Brands" },
  { href: "/owner/categories", label: "Categories" },
  { href: "/owner/products", label: "Products" },
  { href: "/owner/suppliers", label: "Suppliers" },
  { href: "/owner/inventory", label: "Inventory" },
  { href: "/owner/purchases", label: "Purchases" },
  { href: "/owner/orders", label: "Orders" },
  { href: "/owner/delivery-boys", label: "Delivery Boys" },
  { href: "/owner/pos", label: "POS Billing" },
  { href: "/owner/sales", label: "Sales & Invoices" },
  { href: "/owner/returns", label: "Returns" },
  { href: "/owner/reports", label: "Reports" },
  { href: "/owner/settings", label: "Settings" },
];

export function OwnerLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <ProtectedRoute allowedRoles={["owner"]}>
      <div className="flex min-h-screen bg-canvas">
        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar (256px Deep Navy #0F294A) */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-primary text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-16 items-center border-b border-white/10 px-6">
            <Link href="/owner" className="font-display text-xl font-bold tracking-tight text-white">
              Tilak <span className="text-orange-400">Oil</span>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-secondary text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-white/60">{user?.email}</p>
            <button
              onClick={handleLogout}
              className="mt-3 w-full rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-outline-variant bg-white px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-outline-variant p-2 text-sm text-[#4B5563] lg:hidden"
                aria-label="Open menu"
              >
                Menu
              </button>
              <div>
                <h1 className="font-display text-lg font-bold text-primary lg:text-xl">{title}</h1>
                {subtitle && <p className="text-xs text-[#4B5563]">{subtitle}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <div className="rounded-lg bg-primary">
                <NotificationBell />
              </div>
              <span className="rounded-full bg-primary-container px-3 py-1 font-mono text-xs font-medium text-primary">
                OWNER
              </span>
            </div>
          </header>

          <main className="flex-1 p-4 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
