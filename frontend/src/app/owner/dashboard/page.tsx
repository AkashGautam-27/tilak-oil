"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { apiFetch } from "@/lib/api";

interface OverviewData {
  salesModuleAvailable: boolean;
  totalRevenue: number | null;
  todayRevenue: number | null;
  totalOrders: number | null;
  todayOrders: number | null;
  totalCustomers: number;
  totalCompanies: number;
  totalCategories: number;
  totalProducts: number;
  activeProducts: number;
  totalSuppliers: number;
  pendingPurchases: number;
  inventoryItems: number;
  inventoryUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  estimatedInventoryValue: number;
}

interface SalesAnalyticsData {
  available: boolean;
  range: string;
  message?: string;
}

interface InventorySummaryData {
  totalItems: number;
  totalUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
  estimatedSellingValue: number;
  restockItems: {
    _id: string;
    variantSku: string;
    availableQty: number;
    reorderLevel: number;
    productId?: { name: string };
  }[];
}

interface ActivityItem {
  id: string;
  type: "purchase" | "inventory" | "supplier" | "product";
  title: string;
  detail: string;
  timestamp: string;
}

function KpiCard({
  label,
  value,
  badge,
  tone = "default",
}: {
  label: string;
  value: string;
  badge?: string;
  tone?: "default" | "warning" | "danger" | "pending";
}) {
  const accentClass =
    tone === "danger"
      ? "text-danger"
      : tone === "warning"
      ? "text-warning"
      : tone === "pending"
      ? "text-[#4B5563]"
      : "text-primary";

  return (
    <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-[#4B5563]">{label}</p>
        {badge && (
          <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-bold text-[#4B5563]">
            {badge}
          </span>
        )}
      </div>
      <p className={`mt-2 font-mono text-2xl font-bold tabular-nums ${accentClass}`}>{value}</p>
    </div>
  );
}

export default function OwnerDashboardPage() {
  const [range, setRange] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [sales, setSales] = useState<SalesAnalyticsData | null>(null);
  const [invSummary, setInvSummary] = useState<InventorySummaryData | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ov, sa, inv, act] = await Promise.all([
        apiFetch<{ data: OverviewData }>("/dashboard/overview"),
        apiFetch<{ data: SalesAnalyticsData }>(`/dashboard/sales-analytics?range=${range}`),
        apiFetch<{ data: InventorySummaryData }>("/dashboard/inventory-summary"),
        apiFetch<{ data: ActivityItem[] }>("/dashboard/recent-activity?limit=10"),
      ]);
      setOverview(ov.data);
      setSales(sa.data);
      setInvSummary(inv.data);
      setActivities(act.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <OwnerLayout title="Owner Dashboard" subtitle="Real-time business overview powered by MongoDB aggregations">
      {error && (
        <div className="mb-4 rounded-lg border border-danger/30 bg-danger-container px-4 py-3 text-sm text-[#93000B]">
          {error}
        </div>
      )}

      {loading || !overview ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-outline-variant bg-white" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="Total Revenue"
              value={overview.totalRevenue !== null ? `₹${overview.totalRevenue.toLocaleString("en-IN")}` : "—"}
              badge={overview.salesModuleAvailable ? undefined : "Pending Sales Module"}
              tone={overview.salesModuleAvailable ? "default" : "pending"}
            />
            <KpiCard
              label="Today's Revenue"
              value={overview.todayRevenue !== null ? `₹${overview.todayRevenue.toLocaleString("en-IN")}` : "—"}
              badge={overview.salesModuleAvailable ? undefined : "Pending Sales Module"}
              tone={overview.salesModuleAvailable ? "default" : "pending"}
            />
            <KpiCard
              label="Total Orders"
              value={overview.totalOrders !== null ? String(overview.totalOrders) : "—"}
              badge={overview.salesModuleAvailable ? undefined : "Pending Orders Module"}
              tone={overview.salesModuleAvailable ? "default" : "pending"}
            />
            <KpiCard label="Total Customers" value={String(overview.totalCustomers)} />
            <KpiCard label="Products (Active / Total)" value={`${overview.activeProducts} / ${overview.totalProducts}`} />
            <KpiCard label="Suppliers" value={String(overview.totalSuppliers)} />
            <KpiCard label="Pending Purchases" value={String(overview.pendingPurchases)} tone={overview.pendingPurchases > 0 ? "warning" : "default"} />
            <KpiCard label="Est. Inventory Value" value={`₹${overview.estimatedInventoryValue.toLocaleString("en-IN")}`} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <KpiCard label="Low-Stock Items" value={String(overview.lowStockCount)} tone={overview.lowStockCount > 0 ? "warning" : "default"} />
            <KpiCard label="Out-of-Stock Items" value={String(overview.outOfStockCount)} tone={overview.outOfStockCount > 0 ? "danger" : "default"} />
          </div>

          {/* Sales Analytics Panel */}
          <section className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-primary">Sales Analytics</h2>
                <p className="text-xs text-[#4B5563]">Revenue &amp; order trends from real transactions</p>
              </div>
              <div className="flex gap-1.5">
                {(["daily", "weekly", "monthly"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${
                      range === r
                        ? "bg-secondary text-white"
                        : "border border-outline-variant bg-white text-[#4B5563]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-lg border border-dashed border-outline-variant bg-[#F8FAFC] p-6 text-center text-sm text-[#4B5563]">
              {sales?.message || "No sales data available yet."}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Inventory Restock Alerts */}
            <section className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-primary">Inventory Overview</h2>
                <Link href="/owner/inventory" className="text-xs font-bold text-secondary hover:underline">
                  View Inventory →
                </Link>
              </div>
              {invSummary && invSummary.restockItems.length === 0 ? (
                <p className="mt-4 text-sm text-[#4B5563]">No items currently require restocking.</p>
              ) : (
                <div className="mt-4 divide-y divide-outline-variant">
                  {invSummary?.restockItems.map((item) => (
                    <div key={item._id} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p className="font-bold text-primary">{item.productId?.name || item.variantSku}</p>
                        <p className="font-mono text-xs text-[#4B5563]">{item.variantSku}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${item.availableQty === 0 ? "bg-danger-container text-[#93000B]" : "bg-warning-container text-[#78350F]"}`}>
                        {item.availableQty} / {item.reorderLevel}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Activity */}
            <section className="rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
              <h2 className="font-display text-lg font-bold text-primary">Recent Activity</h2>
              {activities.length === 0 ? (
                <p className="mt-4 text-sm text-[#4B5563]">No recent business activity recorded yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-outline-variant">
                  {activities.map((act) => (
                    <div key={act.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                      <div>
                        <p className="font-bold text-[#111827]">{act.title}</p>
                        <p className="text-xs text-[#4B5563]">{act.detail}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[#4B5563]">
                        {new Date(act.timestamp).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </OwnerLayout>
  );
}
