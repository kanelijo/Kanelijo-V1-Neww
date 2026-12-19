"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  GraduationCap,
  Home,
  KeyRound,
  MapPin,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  getCommunityJoinLink,
  type CityCommunitySection,
  type CommunityGroup,
} from "@/lib/whatsapp-communities";

const CATEGORY_META: Record<
  CommunityGroup["category"],
  { Icon: typeof Home; color: string; bg: string }
> = {
  Rooms: {
    Icon: BedDouble,
    color: "#FF6B4A",
    bg: "rgba(255, 107, 74, 0.14)",
  },
  Properties: {
    Icon: Home,
    color: "#FF9F0A",
    bg: "rgba(255, 159, 10, 0.14)",
  },
  Students: {
    Icon: GraduationCap,
    color: "#AF52DE",
    bg: "rgba(175, 82, 222, 0.14)",
  },
  Owners: {
    Icon: KeyRound,
    color: "#30D158",
    bg: "rgba(48, 209, 88, 0.14)",
  },
};

export default function CityCommunityView({
  section,
}: {
  section: CityCommunitySection;
}) {
  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 pb-10 sm:pt-8 sm:pb-16 space-y-5 sm:space-y-6">
        {/* Compact City Header */}
        <div>
          <Link
            href="/communities"
            className="inline-flex items-center gap-1.5 min-h-[36px] -ml-1 px-1 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:opacity-70 transition-colors mb-2.5 sm:mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All Cities</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A]">
              {section.communityCountLabel}
            </span>
            <span className="text-[var(--border-strong)]">•</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
              {section.regions.length}{" "}
              {section.regions.length === 1 ? "community live" : "communities live"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
            {section.city}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {section.description}
          </p>
        </div>

        {/* Region Community Blocks (Previous Horizontal 4-Card Style) */}
        <div className="space-y-5 sm:space-y-6">
          {section.regions.map((region) => (
            <section
              key={region.id}
              id={region.id}
              className="rounded-2xl sm:rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-[var(--shadow-bento)]"
            >
              {/* Region Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 sm:pb-5 sm:mb-5 border-b border-[var(--border-subtle)]">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1F8A3D] dark:text-[#30D158] mb-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{region.areaLabel}</span>
                  </div>
                  <h2 className="text-base sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] break-words">
                    {region.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                    {region.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 shrink-0 sm:max-w-xs sm:justify-end">
                  {region.areasCovered.map((loc) => (
                    <span
                      key={loc}
                      className="px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)]"
                    >
                      {loc}
                    </span>
                  ))}
                </div>
              </div>

              {/* Horizontal 4-Column Group Cards (stacks cleanly on mobile) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
                {region.groups.map((group) => {
                  const meta = CATEGORY_META[group.category];
                  const Icon = meta.Icon;
                  const join = getCommunityJoinLink(
                    `${section.city} (${region.areaLabel})`,
                    group.name,
                    group.inviteUrl
                  );

                  return (
                    <GlassCard
                      key={group.id}
                      variant="default"
                      radius="sm"
                      padding="sm"
                      interactive
                      className="flex flex-col justify-between h-full bg-[var(--bg-canvas)]/70"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div
                            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>

                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                            {group.category}
                          </span>
                        </div>

                        <h3 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1">
                          {group.name}
                        </h3>

                        {group.focus && (
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4 line-clamp-2">
                            {group.focus}
                          </p>
                        )}
                      </div>

                      <a
                        href={join.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-10 sm:h-9 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white active:scale-[0.98] transition-all"
                      >
                        <i
                          className="fa-brands fa-whatsapp text-[#30D158] dark:text-[#1F8A3D] text-sm"
                          aria-hidden="true"
                        />
                        <span>
                          {join.isDirectInvite ? "Join Group" : "Request Invite"}
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </GlassCard>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
