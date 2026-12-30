"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface Notif { _id: string; title: string; message: string; isRead: boolean; createdAt: string; }

export function NotificationBell() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Notif[]>([]);

  const loadUnread = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch<{ data: { count: number } }>("/notifications/unread-count");
      setUnread(res.data.count);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => { loadUnread(); }, [loadUnread]);

  async function toggleOpen() {
    const next = !open;
    setOpen(next);
    if (next && user) {
      const res = await apiFetch<{ data: Notif[] }>("/notifications?limit=15");
      setItems(res.data);
    }
  }

  async function markAll() {
    await apiFetch("/notifications/read-all", { method: "PATCH" });
    setUnread(0);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }

  if (!user) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        className="relative rounded-lg border border-white/20 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/10"
        aria-label="Notifications"
      >
        Alerts
        {unread > 0 && (
          <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-outline-variant bg-white p-3 text-[#111827] shadow-md">
          <div className="mb-2 flex items-center justify-between border-b border-outline-variant pb-2">
            <span className="text-xs font-bold text-primary">Notifications</span>
            <button onClick={markAll} className="text-[11px] font-bold text-secondary">Mark all read</button>
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#4B5563]">No notifications yet.</p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <div key={n._id} className={`rounded-lg p-2 text-xs ${n.isRead ? "bg-white" : "bg-primary-container"}`}>
                  <p className="font-bold text-primary">{n.title}</p>
                  <p className="text-[#4B5563]">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
