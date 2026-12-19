"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  Building2,
  GraduationCap,
  Home,
  KeyRound,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillLink } from "@/components/ui/PillButton";
import {
  COMMUNITY_GUIDELINES,
  WHATSAPP_COMMUNITIES,
  getCommunityJoinLink,
  type CommunityGroup,
} from "@/lib/whatsapp-communities";

type CityFilter = "all" | "sehore" | "bhopal";

const FILTER_OPTIONS: { id: CityFilter; label: string }[] = [
  { id: "all", label: "All Cities" },
  { id: "sehore", label: "Sehore (1 Community)" },
  { id: "bhopal", label: "Bhopal (Regions)" },
];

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

export default function CommunitiesClient() {
  const [selectedCity, setSelectedCity] = useState<CityFilter>("all");
  const [query, setQuery] = useState("");

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();

    return WHATSAPP_COMMUNITIES.filter((section) =>
      selectedCity === "all" ? true : section.id === selectedCity
    )
      .map((section) => {
        if (!q) return section;

        const cityMatches = section.city.toLowerCase().includes(q);

        const matchingRegions = section.regions
          .map((region) => {
            const regionMatches =
              cityMatches ||
              region.name.toLowerCase().includes(q) ||
              region.areaLabel.toLowerCase().includes(q) ||
              region.description.toLowerCase().includes(q) ||
              region.areasCovered.some((a) => a.toLowerCase().includes(q));

            if (regionMatches) return region;

            const matchingGroups = region.groups.filter(
              (g) =>
                g.name.toLowerCase().includes(q) ||
                g.category.toLowerCase().includes(q) ||
                g.focus.toLowerCase().includes(q)
            );

            return { ...region, groups: matchingGroups };
          })
          .filter((region) => region.groups.length > 0);

        return { ...section, regions: matchingRegions };
      })
      .filter((section) => section.regions.length > 0);
  }, [selectedCity, query]);

  const sehoreGroupCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "sehore")?.regions.reduce(
      (sum, r) => sum + r.groups.length,
      0
    ) ?? 0;

  const bhopalRegionCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "bhopal")?.regions.length ?? 0;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[300px] w-[680px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(48,209,88,0.34) 0%, rgba(255,159,10,0.30) 48%, rgba(255,107,74,0.22) 78%, transparent 100%)",
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#30D158]/10 border border-[#30D158]/25 text-[#1F8A3D] dark:text-[#30D158] text-xs font-semibold mb-4">
            <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
            <span>Kanelijo WhatsApp Communities</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.06] max-w-3xl mb-4">
            Local groups built{" "}
            <span className="mango-text-gradient">area by area.</span>
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-8">
            Join the official Kanelijo WhatsApp community for your city or region —
            separate groups for rooms, properties, students, and owners.
          </p>

          {/* At-a-glance City Structure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#FF9F0A]/15 text-[#FF9F0A] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  Sehore · 1 Community
                </p>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {sehoreGroupCount} groups covering the entire city
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#30D158]/15 text-[#1F8A3D] dark:text-[#30D158] flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                  Bhopal · Area-wise Communities
                </p>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {bhopalRegionCount} live region · more regions coming soon
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="sticky top-16 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-2xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {FILTER_OPTIONS.map((opt) => {
              const active = selectedCity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedCity(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    active
                      ? "bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area or group (e.g. Saket Nagar)"
              className="w-full h-9 pl-8 pr-3 rounded-lg text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[#FF9F0A] transition-colors"
            />
          </div>
        </div>
      </div>

      {/* City Sections */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {filteredSections.length === 0 ? (
          <GlassCard variant="elevated" radius="lg" padding="lg" className="text-center">
            <p className="text-base font-semibold text-[var(--text-primary)] mb-1">
              No matching area or group found
            </p>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mb-5">
              Try searching for Sehore, Saket Nagar, BU, Rooms, or Properties — or ask us
              to add your area.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCity("all");
                }}
                className="h-9 px-4 rounded-full text-xs font-medium bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
              >
                Clear Filters
              </button>
              <a
                href={getCommunityJoinLink(query.trim() || "my area").href}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 px-4 inline-flex items-center gap-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Request on WhatsApp
              </a>
            </div>
          </GlassCard>
        ) : (
          filteredSections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-32 space-y-6">
              {/* City Header */}
              <div>
                <div className="inline-flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A]">
                    {section.communityCountLabel}
                  </span>
                  <span className="text-[var(--border-strong)]">•</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] tabular-nums">
                    {section.regions.length}{" "}
                    {section.regions.length === 1 ? "community live" : "communities live"}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  {section.city}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                  {section.description}
                </p>
              </div>

              {/* Region Community Blocks */}
              <div className="space-y-6">
                {section.regions.map((region) => (
                  <div
                    key={region.id}
                    className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-bento)]"
                  >
                    {/* Region Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 mb-5 border-b border-[var(--border-subtle)]">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1F8A3D] dark:text-[#30D158] mb-1">
                          <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{region.areaLabel}</span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                          {region.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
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

                    {/* Group Cards inside this Region Community */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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

                              <h4 className="text-sm font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1">
                                {group.name}
                              </h4>

                              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                                {group.focus}
                              </p>
                            </div>

                            <a
                              href={join.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full h-9 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white transition-all"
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
                  </div>
                ))}

                {/* Note for upcoming Bhopal regions */}
                {section.id === "bhopal" && !query.trim() && (
                  <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        More Bhopal area communities coming soon
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        Tell us your locality in Bhopal and we&apos;ll notify you when your
                        region&apos;s community goes live.
                      </p>
                    </div>
                    <a
                      href={getCommunityJoinLink("Bhopal — New Region Request").href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors shrink-0 self-start sm:self-auto"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Suggest an Area</span>
                    </a>
                  </div>
                )}
              </div>
            </section>
          ))
        )}

        {/* Community Guidelines & New Area Request */}
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <GlassCard variant="default" radius="lg" padding="lg" className="lg:col-span-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-3">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Community Guidelines</span>
            </div>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
              {COMMUNITY_GUIDELINES.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#30D158] mt-2 shrink-0"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard
            variant="dark"
            radius="lg"
            padding="lg"
            className="lg:col-span-2 flex flex-col justify-between"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFB340] mb-2">
                Expanding Area-wise
              </p>
              <h3 className="text-xl font-semibold tracking-[-0.02em] text-white mb-2">
                Don&apos;t see your area yet?
              </h3>
              <p className="text-xs sm:text-sm text-[#A1A1A6] leading-relaxed mb-5">
                Message us your locality in Sehore, Bhopal, or another city and we&apos;ll
                share the closest active group or open a new one.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href={getCommunityJoinLink("New Area Request").href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-semibold bg-[#30D158] text-[#0B0B0F] hover:brightness-105 transition-all"
              >
                <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
              <PillLink
                href="/rooms"
                variant="outline"
                size="sm"
                className="border-white/20 text-white hover:bg-white/10 h-9"
              >
                Browse Rooms
              </PillLink>
            </div>
          </GlassCard>
        </section>

        {/* Subtle cross-link */}
        <p className="text-center text-xs text-[var(--text-secondary)]">
          Have a room or property to share?{" "}
          <Link
            href="/list-room"
            className="text-[var(--text-primary)] font-medium underline underline-offset-4 hover:text-[#FF6B4A] transition-colors"
          >
            List it free on Kanelijo
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
