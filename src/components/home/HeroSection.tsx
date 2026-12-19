"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Building2, CalendarDays, Compass, Plus, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { TypewriterAnimation } from "./Typewriter";
import { DetectedCityText, DetailedCityFooter } from "./DetectedCity";
import { PillLink } from "@/components/ui/PillButton";

export default function HeroSection({
    isLoggedIn,
    totalSpaces = 0,
}: {
    isLoggedIn?: boolean;
    totalSpaces?: number;
}) {
    const formattedSpaces = totalSpaces.toLocaleString("en-IN");
    const focusItems = [
        { icon: "fa-bed", label: "Rooms" },
        { icon: "fa-door-open", label: "PG Rooms" },
        { icon: "fa-building", label: "Flats" },
        { icon: "fa-house", label: "Properties" },
        { icon: "fa-map-location-dot", label: "Plots" },
        { icon: "fa-bag-shopping", label: "Student Accessories" },
        { icon: "fa-book-open", label: "Libraries" },
    ];

    const tickerItems = [...focusItems, ...focusItems, ...focusItems];

    return (
        <section className="relative overflow-hidden bg-[var(--bg-surface)] pt-10 pb-16 sm:pt-16 sm:pb-24">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full opacity-30 blur-[110px] dark:opacity-25"
                style={{
                    background:
                        "radial-gradient(circle, rgba(255,159,10,0.42) 0%, rgba(255,107,74,0.28) 45%, rgba(255,55,95,0.18) 75%, transparent 100%)",
                }}
            />

            <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
                {/* Eyebrow Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="flex items-center justify-center mb-4"
                >
                    <Link
                        href="/referral"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-medium tracking-[-0.01em] text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors shadow-2xs"
                    >
                        <Sparkles className="h-3.5 w-3.5 text-[#FF9F0A]" aria-hidden="true" />
                        <span>Earn ₹100+ via Referral Program (KRP)</span>
                        <ArrowRight className="h-3 w-3 text-[var(--text-secondary)]" aria-hidden="true" />
                    </Link>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.04 }}
                    className="text-[11px] font-semibold tracking-wider uppercase text-[var(--text-secondary)] mb-3"
                >
                    Real Estate · Stay · Personal Financing · Students
                </motion.p>

                {/* Apple-scale Editorial Heading */}
                <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.06 }}
                    className="text-4xl font-semibold tracking-[-0.035em] leading-[1.04] text-[var(--text-primary)] sm:text-6xl lg:text-[68px]"
                >
                    Find the perfect{" "}
                    <span className="block mt-1">
                        <TypewriterAnimation />
                    </span>
                    <span className="block text-[var(--text-primary)] mt-1">
                        in <span className="mango-text-gradient"><DetectedCityText /></span>
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.12 }}
                    className="mx-auto mt-5 max-w-2xl text-lg leading-snug font-medium text-[var(--text-secondary)] sm:text-2xl"
                >
                    Zero-brokerage stays, verified properties, personal financing, and student essentials in one calm platform.
                </motion.p>

                {/* Apple Pill CTA Strip */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.18 }}
                    className="mt-8 flex flex-wrap items-center justify-center gap-3"
                >
                    <PillLink href="/properties" variant="mango" size="lg">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                        <span>Explore Properties</span>
                    </PillLink>

                    <PillLink href="/rooms" variant="outline" size="lg">
                        <span>Find Stay &amp; Rooms</span>
                    </PillLink>

                    <PillLink
                        href={isLoggedIn ? "/list-property" : "/list-room"}
                        variant="glass"
                        size="lg"
                    >
                        <Plus className="h-4 w-4 text-[#FF9F0A]" aria-hidden="true" />
                        <span>List Free</span>
                    </PillLink>
                </motion.div>

                {/* Animated Continuous Category Ribbon */}
                <div className="mt-10 w-full overflow-hidden py-2.5 border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-xl rounded-xl shadow-2xs">
                    <div className="flex space-x-6 animate-marquee whitespace-nowrap text-xs font-medium tracking-wide text-[var(--text-secondary)]">
                        {tickerItems.map((item, i) => (
                            <span key={i} className="inline-flex items-center gap-2">
                                <i className={`fa-solid ${item.icon} text-[#FF9F0A] text-xs`} />
                                <span className="text-[var(--text-primary)]">{item.label}</span>
                                <span className="opacity-30 ml-4">•</span>
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Layered Mango Bento Collage + Central Obsidian Showcase */}
            <div className="relative mx-auto mt-12 max-w-[1220px] px-4 sm:mt-16 sm:px-6">
                <div className="relative flex items-center justify-center gap-4 lg:gap-6">
                    {/* Left flanking Bento cards (hidden on narrow mobile) */}
                    <motion.div
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, delay: 0.22 }}
                        className="hidden w-[250px] shrink-0 space-y-4 md:block lg:w-[270px]"
                    >
                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-bento)]">
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF9F0A]">
                                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                                    Zero Brokerage
                                </span>
                                <span className="rounded-full bg-[#FF9F0A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#FF9F0A] tabular-nums">
                                    0% Fee
                                </span>
                            </div>
                            <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
                                &ldquo;Direct calls to verified room &amp; property owners.&rdquo;
                            </p>
                            <div className="mt-3 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                                <span className="h-5 w-5 rounded-full bg-gradient-to-br from-[#FF9F0A] to-[#FF375F]" />
                                <span className="tabular-nums">{formattedSpaces} active spaces</span>
                            </div>
                        </div>

                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-gradient-to-br from-[#FF9F0A]/15 via-[#FF6B4A]/10 to-[#FF375F]/15 p-5 shadow-[var(--shadow-bento)]">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                                <CalendarDays className="h-4 w-4 text-[#FF6B4A]" aria-hidden="true" />
                                <span>Built for India</span>
                            </div>
                            <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                                4 Core Pillars
                            </p>
                            <p className="mt-1 text-xs text-[var(--text-secondary)]">
                                Real Estate, Stay, Financing &amp; Student Tools
                            </p>
                        </div>
                    </motion.div>

                    {/* Central Hero Showcase Frame */}
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.14 }}
                        className="mango-iridescent-ring relative w-full max-w-[600px] overflow-hidden rounded-[24px] border border-transparent bg-[#0B0B0F] text-[#F5F5F7] shadow-[0_32px_90px_-24px_rgba(255,107,74,0.35)]"
                    >
                        <div className="relative w-full h-56 sm:h-72 md:h-80">
                            <Image
                                src="/hero-banner.webp"
                                alt="Kanelijo — Real Estate, Stay, Personal Financing & Student Services"
                                fill
                                className="object-cover object-center"
                                priority
                                sizes="(max-width: 768px) 100vw, 700px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/35 to-transparent" />
                        </div>

                        <div className="px-5 pb-5 pt-2 sm:px-6 sm:pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-semibold text-white">
                                    Kane<span className="mango-text-gradient">lijo</span> Ecosystem
                                </p>
                                <p className="text-xs text-[#A1A1A6]">
                                    100% Free Owner Listings · Verified Directly
                                </p>
                            </div>
                            <DetailedCityFooter />
                        </div>
                    </motion.div>

                    {/* Right flanking Bento card (hidden on narrow viewports) */}
                    <motion.div
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, delay: 0.25 }}
                        className="hidden w-[250px] shrink-0 space-y-4 lg:block lg:w-[270px]"
                    >
                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-bento)]">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                Quick Categories
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {[
                                    { href: "/rooms", label: "Stay & Rooms" },
                                    { href: "/properties", label: "Real Estate" },
                                    { href: "/libraries", label: "Libraries" },
                                    { href: "/education", label: "Students" },
                                    { href: "/contact?subject=Personal+Financing", label: "Financing" },
                                ].map((pill) => (
                                    <Link
                                        key={pill.label}
                                        href={pill.href}
                                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[#FF9F0A]/50 transition-colors"
                                    >
                                        {pill.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 shadow-[var(--shadow-bento)]">
                            <div className="grid grid-cols-2 gap-3 text-left">
                                <div>
                                    <div className="text-xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums">
                                        100%
                                    </div>
                                    <div className="text-[11px] text-[var(--text-secondary)]">
                                        free listing
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xl font-semibold tracking-tight text-[#30D158] tabular-nums">
                                        ₹0
                                    </div>
                                    <div className="text-[11px] text-[var(--text-secondary)]">
                                        hidden broker fee
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Compact KPI Strip visible across all screens */}
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
                    {[
                        { value: "0%", label: "brokerage fee" },
                        { value: formattedSpaces, label: "stays & properties" },
                        { value: "100%", label: "free listings" },
                        { value: "4", label: "core pillars" },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 text-center shadow-[var(--shadow-bento)]"
                        >
                            <div className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] tabular-nums mb-0.5">
                                {stat.value}
                            </div>
                            <div className="text-xs font-medium text-[var(--text-secondary)]">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
