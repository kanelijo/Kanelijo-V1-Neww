"use client";

import Link from "next/link";
import { Building2, ChevronRight, ShieldCheck, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  COMMUNITY_GUIDELINES,
  WHATSAPP_COMMUNITIES,
  getCommunityJoinLink,
} from "@/lib/whatsapp-communities";

export default function CommunitiesClient() {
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

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:pt-8 sm:pb-16">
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

        {/* City Cards — City Name Only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 max-w-2xl mb-8 sm:mb-10">
          {WHATSAPP_COMMUNITIES.map((city) => {
            const isSehore = city.id === "sehore";

            return (
              <Link
                key={city.id}
                href={`/communities/${city.id}`}
                className="group min-h-[60px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[rgba(255,159,10,0.4)] hover:shadow-[0_14px_32px_-16px_rgba(255,107,74,0.28)] active:scale-[0.985] px-4 py-3.5 flex items-center gap-3.5 transition-all duration-200"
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

                <span className="text-base font-semibold text-[var(--text-primary)] flex-1 min-w-0 truncate">
                  {city.city}
                </span>

                <ChevronRight
                  className="w-4 h-4 shrink-0 text-[var(--text-secondary)] group-hover:text-[#FF6B4A] group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>

        {/* Dark Info Card Below Cities */}
        <GlassCard
          variant="dark"
          radius="lg"
          padding="lg"
          className="bg-[#0B0B0F] text-[#F5F5F7] border-white/10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FFB340] mb-3">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Guidelines</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#A1A1A6] leading-relaxed">
                {COMMUNITY_GUIDELINES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#30D158] mt-1.5 shrink-0"
                    />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-between md:items-end md:text-right gap-4 border-t md:border-t-0 md:border-l border-white/10 pt-5 md:pt-0 md:pl-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white mb-1.5">
                  Need a new area?
                </p>
                <p className="text-xs sm:text-sm text-[#A1A1A6] leading-relaxed max-w-sm">
                  Message us your locality and we&apos;ll share the nearest group or
                  start a new one.
                </p>
              </div>

              <div className="flex flex-wrap md:justify-end items-center gap-2.5">
                <a
                  href={getCommunityJoinLink("New Area Request").href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 px-4 rounded-full text-xs font-semibold bg-[#30D158] text-[#0B0B0F] hover:brightness-105 active:scale-[0.98] transition-all"
                >
                  <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
                <Link
                  href="/list-room"
                  className="inline-flex items-center justify-center h-10 sm:h-9 px-4 rounded-full text-xs font-medium text-[#E5E5EA] border border-white/15 hover:bg-white/10 active:scale-[0.98] transition-all"
                >
                  List room free
                </Link>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
