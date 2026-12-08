"use client";

import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTheme, type ThemePreference } from "@/components/ui/ThemeProvider";

interface ThemeToggleProps {
  variant?: "segmented" | "compact";
  className?: string;
  showLabels?: boolean;
}

const OPTIONS: readonly {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export default function ThemeToggle({
  variant = "compact",
  className,
  showLabels = false,
}: ThemeToggleProps) {
  const { theme, setTheme, cycleTheme, mounted } = useTheme();

  if (variant === "compact") {
    const active = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[0];
    const ActiveIcon = mounted ? active.Icon : Sun;
    return (
      <button
        type="button"
        onClick={cycleTheme}
        aria-label={`Theme: ${mounted ? active.label : "Light"}. Click to switch.`}
        title={`Theme: ${mounted ? active.label : "Light"}`}
        className={cn(
          "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
          "border-[var(--border-subtle)] bg-[var(--bg-glass)] text-[var(--text-primary)] backdrop-blur-xl",
          "hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]",
          className
        )}
      >
        <ActiveIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border p-1 backdrop-blur-xl",
        "border-[var(--border-subtle)] bg-[var(--bg-glass)] shadow-sm",
        className
      )}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive = mounted ? theme === value : value === "light";
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={isActive}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className={cn(
              "relative inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId="kanelijo-theme-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full bg-[var(--bg-surface)] shadow-xs ring-1 ring-[var(--border-subtle)]"
              />
            )}
            <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            {showLabels && <span className="relative z-10">{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
