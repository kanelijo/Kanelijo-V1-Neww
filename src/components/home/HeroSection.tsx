"use client";

import Link from "next/link";
import { BedDouble, BookOpen, GraduationCap, Home, Wallet } from "lucide-react";

const CATEGORIES = [
  {
    href: "/rooms",
    label: "Rooms",
    Icon: BedDouble,
    ring: "border-[#D99B84]/80 bg-[#FAF0EB] dark:bg-[#2A1D18] text-[#A84928] dark:text-[#E89B82]",
  },
  {
    href: "/properties",
    label: "Properties",
    Icon: Home,
    ring: "border-[#B5C8B2]/80 bg-[#EFF4EE] dark:bg-[#192319] text-[#4B6B46] dark:text-[#8FB888]",
  },
  {
    href: "/education",
    label: "Students",
    Icon: GraduationCap,
    ring: "border-[#C6BCE2]/80 bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3]",
  },
  {
    href: "/libraries",
    label: "Libraries",
    Icon: BookOpen,
    ring: "border-[#DFC68E]/80 bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D]",
  },
  {
    href: "/contact?subject=Personal+Financing",
    label: "Financing",
    Icon: Wallet,
    ring: "border-[#ABC5D8]/80 bg-[#EFF5F9] dark:bg-[#182229] text-[#38698A] dark:text-[#8FB9D4]",
  },
] as const;

export default function HeroSection() {
  return (
    <div className="pb-6 border-b border-[var(--border-subtle)]">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--text-primary)] mb-5">
        Discover
      </h1>

      {/* 5 Minimal Category Circles */}
      <div className="flex items-center gap-4 sm:gap-7 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const Icon = cat.Icon;
          return (
            <Link
              key={cat.label}
              href={cat.href}
              className="flex flex-col items-center gap-2 shrink-0 group"
            >
              <span
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center transition-transform group-hover:scale-105 ${cat.ring}`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {cat.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
