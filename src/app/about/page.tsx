"use client";

import Link from "next/link";
import { Building2, BedDouble, Wallet, Users, ShieldCheck, ArrowRight } from "lucide-react";
import { PillLink } from "@/components/ui/PillButton";
import Footer from "@/components/layout/Footer";

const PILLARS = [
    {
        icon: BedDouble,
        tag: "Initial Stage",
        title: "Verified Stay & Room Finding",
        desc: "Zero-brokerage rooms, PGs, and student flats connecting seekers directly with verified owners.",
        tile: "bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B]",
    },
    {
        icon: Building2,
        tag: "Properties",
        title: "Real Estate & Properties",
        desc: "Direct discovery for residential homes, plots, and commercial spaces without middlemen.",
        tile: "bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B]",
    },
    {
        icon: Wallet,
        tag: "Financing",
        title: "Personal Financing",
        desc: "Accessible personal financing guidance built around everyday student and family goals.",
        tile: "bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D]",
    },
    {
        icon: Users,
        tag: "Community",
        title: "Libraries & Student Hubs",
        desc: "Study libraries, education discovery, and #kanelijocommunity referrals across India.",
        tile: "bg-[#F4F1FA] dark:bg-[#211D2C] text-[#634FA2] dark:text-[#B4A6E3]",
    },
] as const;

export default function AboutPage() {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
            <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-16 space-y-10">

                {/* Centered Editorial Header */}
                <header className="text-center max-w-3xl mx-auto">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-3">
                        About Kanelijo
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] leading-[1.12] mb-4">
                        Beyond room finding — Real Estate, Verified Stays, and Personal Financing.
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl mx-auto">
                        We started with zero-brokerage student room finding. Today Kanelijo also connects people with verified properties, quiet study libraries, and personal financing.
                    </p>
                </header>

                {/* 4 Pillar Cards */}
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {PILLARS.map((p) => {
                        const Icon = p.icon;
                        return (
                            <div
                                key={p.title}
                                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col"
                            >
                                <div className="flex items-center justify-between mb-5">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.tile}`}>
                                        <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                                    </div>
                                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                        {p.tag}
                                    </span>
                                </div>
                                <h2 className="text-base font-semibold text-[var(--text-primary)] mb-2">
                                    {p.title}
                                </h2>
                                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                                    {p.desc}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Simple Trust Row */}
                <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <div>
                            <h3 className="text-base font-semibold text-[var(--text-primary)]">
                                Zero brokerage · Free listings
                            </h3>
                            <p className="text-[var(--text-secondary)] text-sm mt-1 leading-relaxed">
                                Direct owner contact and free listings across rooms, properties, and study libraries.
                            </p>
                        </div>
                    </div>
                    <PillLink href="/trust-and-safety" variant="outline" size="sm" className="shrink-0">
                        <span>Trust &amp; Safety</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </PillLink>
                </section>

                {/* Calm Peach CTA Card */}
                <section className="rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[var(--border-subtle)] p-8 sm:p-10 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Explore Kanelijo
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[var(--text-primary)] mb-3">
                        Find your next space directly
                    </h2>
                    <p className="text-[var(--text-secondary)] max-w-xl mx-auto mb-6 text-sm sm:text-base leading-relaxed">
                        Browse verified rooms, properties, and student libraries with zero middlemen.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3">
                        <Link
                            href="/properties"
                            className="inline-flex items-center justify-center rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white px-6 py-2.5 text-sm font-medium transition-colors"
                        >
                            Explore Properties
                        </Link>
                        <Link
                            href="/rooms"
                            className="inline-flex items-center justify-center rounded-full bg-[#B24B2B] text-white hover:bg-[#9C3F23] px-6 py-2.5 text-sm font-medium transition-colors"
                        >
                            Explore Stay &amp; Rooms
                        </Link>
                        <Link
                            href="/referral"
                            className="inline-flex items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--text-primary)] px-6 py-2.5 text-sm font-medium transition-colors"
                        >
                            Referral Program
                        </Link>
                    </div>
                </section>

            </div>

            <Footer />
        </div>
    );
}
