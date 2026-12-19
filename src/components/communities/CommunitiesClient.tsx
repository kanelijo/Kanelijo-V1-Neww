"use client";

import Link from "next/link";
import { Building2, ChevronRight, Users } from "lucide-react";
import { WHATSAPP_COMMUNITIES } from "@/lib/whatsapp-communities";

export default function CommunitiesClient() {
  const sehoreGroupCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "sehore")?.regions.reduce(
      (sum, r) => sum + r.groups.length,
      0
    ) ?? 0;

  const bhopalRegionCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "bhopal")?.regions.length ?? 0;

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[280px] w-[680px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(48,209,88,0.34) 0%, rgba(255,159,10,0.30) 48%, rgba(255,107,74,0.22) 78%, transparent 100%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-10 sm:pt-8 sm:pb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#30D158]/10 border border-[#30D158]/25 text-[#1F8A3D] dark:text-[#30D158] text-[11px] sm:text-xs font-semibold mb-3.5 sm:mb-4">
          <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
          <span>Kanelijo WhatsApp Communities</span>
        </div>

        <h1 className="text-[28px] sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] max-w-3xl mb-3">
          Local groups built{" "}
          <span className="mango-text-gradient">area by area.</span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-6 sm:mb-7">
          Join the official Kanelijo WhatsApp community for your city or region —
          separate groups for rooms, properties, students, and owners.
        </p>

        {/* City Cards → Dedicated City Page */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 max-w-2xl">
          {WHATSAPP_COMMUNITIES.map((city) => {
            const isSehore = city.id === "sehore";

            return (
              <Link
                key={city.id}
                href={`/communities/${city.id}`}
                className="group min-h-[68px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.4)] hover:shadow-[0_14px_32px_-16px_rgba(255,107,74,0.28)] active:scale-[0.985] px-4 py-3.5 sm:py-4 flex items-center gap-3.5 transition-all duration-200"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                    isSehore
                      ? "bg-[#FF9F0A]/15 text-[#FF9F0A]"
                      : "bg-[#30D158]/15 text-[#1F8A3D] dark:text-[#30D158]"
                  }`}
                >
                  {isSehore ? (
                    <Users className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                    {city.city} ·{" "}
                    {isSehore ? "1 Community" : "Area-wise Communities"}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums mt-0.5">
                    {isSehore
                      ? `${sehoreGroupCount} groups covering the entire city`
                      : `${bhopalRegionCount} live region · more regions coming soon`}
                  </p>
                </div>

                <ChevronRight
                  className="w-4 h-4 shrink-0 text-[var(--text-secondary)] group-hover:text-[#FF6B4A] group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
