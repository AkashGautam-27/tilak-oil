"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { user, loading, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Tilak Oil</h1>
        <p className="mt-2 text-sm text-slate-600">
          Automobile Oil Shop Management &amp; E-Commerce Platform.
        </p>

        {!loading && user ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-slate-700">
              Signed in as <span className="font-medium">{user.name}</span> ({user.role})
            </p>
            <button
              onClick={() => logout()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
