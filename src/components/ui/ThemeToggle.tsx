"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "./Button";
import { useTheme } from "@/src/providers/ThemeProvider";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const Icon = isDark ? Moon : Sun;
  const label = isDark ? "Dark" : "Light";

  return (
    <Button
      variant="outline"
      className={["h-10 rounded-full px-4 text-sm font-semibold", className].filter(Boolean).join(" ")}
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <Icon size={16} />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}

