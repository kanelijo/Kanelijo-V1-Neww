"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  variant?: "default" | "elevated" | "dark" | "iridescent";
  radius?: "sm" | "md" | "lg" | "xl";
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
  children?: React.ReactNode;
}

const RADIUS_MAP = {
  sm: "rounded-xl",
  md: "rounded-2xl",
  lg: "rounded-2xl",
  xl: "rounded-2xl",
} as const;

const PADDING_MAP = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
} as const;

const VARIANT_MAP = {
  default:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]",
  elevated:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-glass)]",
  dark:
    "bg-[#1D1C1A] text-[#F5F4F0] border border-white/10 shadow-[0_14px_36px_-14px_rgba(0,0,0,0.45)]",
  iridescent:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)]",
} as const;

export function GlassCard({
  variant = "default",
  radius = "sm",
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className={cn(
        "group relative overflow-hidden transition-[border-color,box-shadow] duration-200",
        RADIUS_MAP[radius],
        PADDING_MAP[padding],
        VARIANT_MAP[variant],
        interactive &&
          "hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-glass)]",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
