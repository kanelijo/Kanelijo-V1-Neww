import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface KanelijoLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { box: "h-7 w-7", px: 28, text: "text-sm" },
  md: { box: "h-8 w-8", px: 32, text: "text-base" },
  lg: { box: "h-10 w-10", px: 40, text: "text-lg" },
} as const;

export function KanelijoLogo({
  size = "md",
  showWordmark = true,
  className,
}: KanelijoLogoProps) {
  const { box, px, text } = SIZE_MAP[size];

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <Image
        src="/kanelijo-logo-transparent.png"
        alt="Kanelijo Logo"
        width={px}
        height={px}
        priority
        className={cn("shrink-0 object-contain", box)}
      />
      {showWordmark && (
        <span
          className={cn(
            "font-semibold tracking-[-0.02em] text-[var(--text-primary)]",
            text
          )}
        >
          Kane<span className="mango-text-gradient">lijo</span>
        </span>
      )}
    </span>
  );
}
