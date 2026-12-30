"use client";

import React from "react";
import { useTheme, type ThemeMode } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <select
      aria-label="Select theme"
      value={theme}
      onChange={(e) => setTheme(e.target.value as ThemeMode)}
      className="rounded-lg border border-white/25 bg-primary px-2 py-1 text-xs font-bold text-white focus:outline-none"
    >
      <option value="light">Light</option>
      <option value="dark">Dark</option>
      <option value="system">System</option>
    </select>
  );
}
