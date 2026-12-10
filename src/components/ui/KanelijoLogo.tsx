import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface KanelijoLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-7 w-7", px: 28, text: "text-base" },
  md: { box: "h-8 w-8", px: 32, text: "text-lg" },
  lg: { box: "h-10 w-10", px: 40, text: "text-xl" },
} as const;

export function KanelijoLogo({
  size = "md",
  showWordmark = true,
  className,
}: KanelijoLogoProps) {
  const { box, px, text } = SIZE_MAP[size];

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden",
          box
        )}
      >
        <Image
          src="/main-logo.jpeg"
          alt="Kanelijo Logo"
          width={px}
          height={px}
          className="h-full w-full object-cover"
        />
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-semibold tracking-[-0.02em] text-[var(--text-primary)]",
            text
          )}
        >
          Kane<span className="text-[#B24B2B]">lijo</span>
        </span>
      )}
    </span>
  );
}
