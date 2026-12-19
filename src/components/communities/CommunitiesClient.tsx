"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  BedDouble,
  Building2,
  ChevronRight,
  GraduationCap,
  Home,
  KeyRound,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  COMMUNITY_GUIDELINES,
  WHATSAPP_COMMUNITIES,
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

export default function CommunitiesClient() {
  const [selectedCityId, setSelectedCityId] = useState<CityCommunitySection["id"] | null>(
    null
  );
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);

  const selectedCity =
    WHATSAPP_COMMUNITIES.find((c) => c.id === selectedCityId) ?? null;

  const selectedRegion =
    selectedCity?.regions.find((r) => r.id === selectedRegionId) ?? null;

  const handleSelectCity = (cityId: CityCommunitySection["id"]) => {
    if (selectedCityId === cityId) {
      setSelectedCityId(null);
      setSelectedRegionId(null);
      return;
    }
    setSelectedCityId(cityId);
    setSelectedRegionId(null);
  };

  const sehoreGroupCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "sehore")?.regions.reduce(
      (sum, r) => sum + r.groups.length,
      0
    ) ?? 0;

  const bhopalRegionCount =
    WHATSAPP_COMMUNITIES.find((c) => c.id === "bhopal")?.regions.length ?? 0;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Hero Header + Interactive City Tabs */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/2 h-[300px] w-[680px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
          style={{
            background:
              "radial-gradient(circle, rgba(48,209,88,0.34) 0%, rgba(255,159,10,0.30) 48%, rgba(255,107,74,0.22) 78%, transparent 100%)",
          }}
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#30D158]/10 border border-[#30D158]/25 text-[#1F8A3D] dark:text-[#30D158] text-xs font-semibold mb-4">
            <i className="fa-brands fa-whatsapp text-sm" aria-hidden="true" />
            <span>Kanelijo WhatsApp Communities</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.06] max-w-3xl mb-4">
            Local groups built{" "}
            <span className="mango-text-gradient">area by area.</span>
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mb-8">
            Pick your city, select an area, and join the WhatsApp groups you need.
          </p>

          {/* Interactive City Tab Cards */}
          <div
            role="tablist"
            aria-label="Select a city"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl"
          >
            {WHATSAPP_COMMUNITIES.map((city) => {
              const isSelected = selectedCityId === city.id;
              const isSehore = city.id === "sehore";

              return (
                <button
                  key={city.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCity(city.id)}
                  className={`group text-left rounded-2xl px-4 py-4 flex items-center gap-3.5 transition-all duration-200 border cursor-pointer ${
                    isSelected
                      ? "bg-[var(--bg-surface)] border-[#FF9F0A]/70 ring-2 ring-[#FF9F0A]/20 shadow-[0_14px_32px_-16px_rgba(255,107,74,0.35)]"
                      : "bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]"
                  }`}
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
                        : `${bhopalRegionCount} live region · more coming soon`}
                    </p>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-all ${
                      isSelected
                        ? "text-[#FF9F0A] rotate-90"
                        : "text-[var(--text-secondary)] group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Progressive City -> Area -> Community Groups Area */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-12">
        <AnimatePresence mode="wait">
          {!selectedCity ? (
            <motion.div
              key="empty-prompt"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/60 px-6 py-10 text-center"
            >
              <MapPin
                className="w-5 h-5 text-[#FF9F0A] mx-auto mb-2.5"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Select a city above to view areas
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Choose Sehore or Bhopal to browse available areas and WhatsApp groups.
              </p>
            </motion.div>
          ) : !selectedRegion ? (
            /* Step 2: Areas inside the selected City */
            <motion.section
              key={`areas-${selectedCity.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF6B4A]">
                    {selectedCity.city} · Select an area
                  </p>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] mt-0.5">
                    Areas in {selectedCity.city}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCityId(null);
                    setSelectedRegionId(null);
                  }}
                  className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  Change city
                </button>
              </div>

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-bento)]">
                {selectedCity.regions.map((region) => (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegionId(region.id)}
                    className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 hover:bg-[var(--bg-canvas)]/70 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#30D158]/12 text-[#1F8A3D] dark:text-[#30D158] flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                            {region.areaLabel}
                          </span>
                          <span className="text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
                            {region.groups.length} groups
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                          {region.areasCovered.join(" · ")}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] group-hover:text-[#FF6B4A] transition-colors shrink-0">
                      <span className="hidden sm:inline">View groups</span>
                      <ChevronRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                ))}

                {selectedCity.id === "bhopal" && (
                  <a
                    href={getCommunityJoinLink("Bhopal — New Area Request").href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full px-5 py-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[var(--bg-canvas)]/60 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[var(--bg-canvas)] border border-dashed border-[var(--border-strong)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)]">
                          More Bhopal areas coming soon
                        </p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          Request your locality on WhatsApp
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[#FF6B4A] shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </motion.section>
          ) : (
            /* Step 3: Community Groups List for the selected Area */
            <motion.section
              key={`community-${selectedRegion.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedRegionId(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-2"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to {selectedCity.city} areas</span>
                  </button>

                  <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                    {selectedRegion.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                    {selectedRegion.areasCovered.join(" · ")}
                  </p>
                </div>

                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1F8A3D] dark:text-[#30D158] tabular-nums shrink-0">
                  {selectedRegion.groups.length} groups available
                </span>
              </div>

              {/* Clean Stacked List Rows (WhatsApp Community Style) */}
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)] overflow-hidden shadow-[var(--shadow-bento)]">
                {selectedRegion.groups.map((group) => {
                  const meta = CATEGORY_META[group.category];
                  const Icon = meta.Icon;
                  const join = getCommunityJoinLink(
                    `${selectedCity.city} (${selectedRegion.areaLabel})`,
                    group.name,
                    group.inviteUrl
                  );

                  return (
                    <div
                      key={group.id}
                      className="px-4 py-4 sm:px-6 flex items-center justify-between gap-4 hover:bg-[var(--bg-canvas)]/60 transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-[15px] font-semibold text-[var(--text-primary)] truncate">
                            {group.name}
                          </h3>
                          <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-0.5">
                            {group.focus}
                          </p>
                        </div>
                      </div>

                      <a
                        href={join.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-4 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] text-[#F5F5F7] hover:bg-[#2C2C30] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] dark:hover:bg-white transition-all shrink-0 whitespace-nowrap"
                      >
                        <i
                          className="fa-brands fa-whatsapp text-[#30D158] dark:text-[#1F8A3D] text-sm"
                          aria-hidden="true"
                        />
                        <span>{join.isDirectInvite ? "Join" : "Request"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Compact Guidelines & Request Row */}
        <section className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm text-[var(--text-secondary)]">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
              <span>Guidelines</span>
            </div>
            <ul className="space-y-1.5 leading-relaxed">
              {COMMUNITY_GUIDELINES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#30D158] mt-1.5 shrink-0"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between md:items-end md:text-right gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                Need a new area?
              </p>
              <p className="leading-relaxed max-w-sm">
                Message us your locality and we&apos;ll share the nearest group or start a
                new one.
              </p>
            </div>
            <div className="flex flex-wrap md:justify-end gap-2">
              <a
                href={getCommunityJoinLink("New Area Request").href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:border-[#30D158]/60 transition-colors"
              >
                <i className="fa-brands fa-whatsapp text-[#30D158]" aria-hidden="true" />
                <span>Message on WhatsApp</span>
              </a>
              <Link
                href="/list-room"
                className="inline-flex items-center h-9 px-4 rounded-full text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                List room free
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
