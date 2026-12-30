"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRoleRedirectPath, useAuth } from "@/context/AuthContext";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export function StoreHeader() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [search, setSearch] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : "/products");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-primary text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 lg:px-8">
        <Link href="/" className="font-display text-xl font-bold tracking-tight">
          Tilak <span className="text-orange-400">Oil</span>
        </Link>

        <form onSubmit={handleSearch} className="order-3 flex w-full max-w-md flex-1 md:order-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search oils, brands, viscosity (5W-30)..."
            className="w-full rounded-l-lg bg-white px-3 py-1.5 text-sm text-[#111827] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-r-lg bg-accent px-4 py-1.5 text-sm font-bold text-white hover:bg-accent/90"
          >
            Search
          </button>
        </form>

        <nav className="order-2 flex items-center gap-4 text-sm font-medium md:order-3">
          <Link href="/products" className="text-white/90 hover:text-white">Products</Link>
          <Link href="/wishlist" className="text-white/90 hover:text-white">Wishlist</Link>
          <Link href="/cart" className="text-white/90 hover:text-white">Cart</Link>
          <ThemeToggle />
          {!loading && user ? (
            <>
              <NotificationBell />
              {user.role === "customer" ? (
                <>
                  <Link href="/my-returns" className="text-white/90 hover:text-white">Returns</Link>
                  <Link href="/profile" className="text-white/90 hover:text-white">Profile</Link>
                </>
              ) : (
                <Link href={getRoleRedirectPath(user.role)} className="rounded bg-secondary px-2.5 py-1 text-xs font-bold text-white">
                  Dashboard
                </Link>
              )}
              <button
                onClick={() => logout()}
                className="rounded border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-bold text-white">
              Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
