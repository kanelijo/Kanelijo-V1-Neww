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
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center rounded-xl p-[2px] overflow-hidden",
          box
        )}
        style={{
          background:
            "linear-gradient(135deg, #FFB340 0%, #FF9F0A 32%, #FF6B4A 68%, #FF375F 100%)",
          boxShadow: "0 6px 18px -6px rgba(255, 107, 74, 0.55)",
        }}
      >
        <Image
          src="/main-logo.jpeg"
          alt="Kanelijo Logo"
          width={px}
          height={px}
          className="h-full w-full rounded-[10px] object-cover"
        />
      </span>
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
