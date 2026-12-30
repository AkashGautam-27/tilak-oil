"use client";

import React from "react";
import { OwnerLayout } from "@/components/layout/OwnerLayout";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";

const OPTIONS: { mode: ThemeMode; label: string; desc: string }[] = [
  { mode: "light", label: "Light Mode", desc: "Crisp white cards on cool light-grey canvas." },
  { mode: "dark", label: "Dark Mode", desc: "Low-glare dark navy surfaces for night viewing." },
  { mode: "system", label: "System Default", desc: "Automatically follows your device appearance." },
];

export default function OwnerSettingsPage() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <OwnerLayout title="Settings" subtitle="Appearance and workspace preferences">
      <div className="max-w-2xl rounded-xl border border-outline-variant bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-primary">Theme Customization</h2>
        <p className="mt-1 text-xs text-[#4B5563]">
          Current active appearance: <strong className="uppercase">{resolvedTheme}</strong>
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {OPTIONS.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              onClick={() => setTheme(opt.mode)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                theme === opt.mode
                  ? "border-secondary bg-primary-container text-primary"
                  : "border-outline-variant hover:border-secondary"
              }`}
            >
              <p className="text-sm font-bold">{opt.label}</p>
              <p className="mt-1 text-xs text-[#4B5563]">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </OwnerLayout>
  );
}
