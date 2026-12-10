"use client";

import { Building2, BedDouble, Wallet, Users, ShieldCheck, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { PillLink } from "@/components/ui/PillButton";
import Footer from "@/components/layout/Footer";

export default function AboutPage() {
    const pillars = [
        {
            icon: BedDouble,
            tag: "Initial Stage",
            title: "Verified Stay & Room Finding",
            desc: "Kanelijo started at the ground level with zero-brokerage room finding services — helping students and relocating seekers connect directly with verified room, PG, and flat owners.",
        },
        {
            icon: Building2,
            tag: "Expanded Wide",
            title: "Real Estate & Properties",
            desc: "Today we are open wide across Real Estate — enabling buyers, sellers, and tenants to discover residential homes, residential & highway plots, and commercial halls directly.",
        },
        {
            icon: Wallet,
            tag: "Financial Empowerment",
            title: "Personal Financing",
            desc: "We are expanding into Personal Financing solutions designed for everyday real-life goals — supporting students, renters, families, and property seekers.",
        },
        {
            icon: Users,
            tag: "Community",
            title: "Students & #kanelijocommunity",
            desc: "At our heart, Kanelijo is oriented around students and student communities across India — connecting study libraries, coachings, gigs, and referral rewards.",
        },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[#FF6B4A] selection:text-white relative overflow-hidden">
            {/* Warm Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[380px] w-[820px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        "radial-gradient(circle, rgba(255,159,10,0.42) 0%, rgba(255,107,74,0.28) 45%, rgba(255,55,95,0.16) 75%, transparent 100%)",
                }}
            />

            <div className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-20">
                {/* Editorial Header */}
                <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#FF9F0A]/25 bg-[#FF9F0A]/10 text-[#FF9F0A] text-xs font-semibold uppercase tracking-wider mb-4">
                        About Kanelijo
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] leading-[1.08] mb-5">
                        Beyond room finding &mdash; built for{" "}
                        <span className="mango-text-gradient">Real Estate, Stay &amp; Personal Financing</span>.
                    </h1>
                    <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                        Kanelijo began with room finding services at its initial stage. Today, we have opened wide into Real Estate, Personal Financing, Verified Stay, and our growing student community.
                    </p>
                </div>

                {/* Vision Banner */}
                <div className="w-full h-72 md:h-96 rounded-[24px] mb-12 sm:mb-14 overflow-hidden relative border border-[var(--border-subtle)] shadow-[var(--shadow-glass)] bg-[#0B0B0F]">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop)` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F]/90 via-[#0B0B0F]/45 to-transparent" />
                    <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 text-white">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB340] mb-2">
                            Our Vision
                        </p>
                        <p className="text-xl sm:text-3xl font-semibold tracking-[-0.025em] max-w-2xl leading-snug">
                            Properties, Stay, Personal Financing, and Student Communities — connected directly with zero middlemen.
                        </p>
                    </div>
                </div>

                {/* 4 Pillars Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-12 sm:mb-14">
                    {pillars.map((p) => {
                        const Icon = p.icon;
                        return (
                            <GlassCard
                                key={p.title}
                                variant="elevated"
                                radius="md"
                                padding="md"
                                interactive
                                className="flex flex-col"
                            >
                                <div className="flex items-center justify-between mb-5">
                                    <div className="w-11 h-11 bg-[#FF9F0A]/10 text-[#FF9F0A] border border-[#FF9F0A]/20 rounded-xl flex items-center justify-center">
                                        <Icon className="w-5 h-5" aria-hidden="true" />
                                    </div>
                                    <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                        {p.tag}
                                    </span>
                                </div>
                                <h2 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-2">
                                    {p.title}
                                </h2>
                                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                                    {p.desc}
                                </p>
                            </GlassCard>
                        );
                    })}
                </div>

                {/* Trust Bar */}
                <div className="rounded-[24px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-bento)] p-6 sm:p-8 mb-12 sm:mb-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#30D158]/10 border border-[#30D158]/20 text-[#30D158] flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                                Zero Brokerage · 100% Free Listings
                            </h3>
                            <p className="text-[var(--text-secondary)] text-sm mt-1 leading-relaxed">
                                Whether you are listing a property, offering student accommodation, or browsing verified study libraries, Kanelijo keeps direct owner discovery 100% free.
                            </p>
                        </div>
                    </div>
                    <PillLink href="/trust-and-safety" variant="outline" size="sm" className="shrink-0 h-10 px-5 text-xs">
                        <span>Trust &amp; Verification</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </PillLink>
                </div>

                {/* Obsidian Call to Action */}
                <div className="rounded-[24px] bg-[#0B0B0F] text-[#F5F5F7] p-8 sm:p-14 text-center shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)] border border-white/10 relative overflow-hidden">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[560px] -translate-x-1/2 rounded-full opacity-35 blur-[100px]"
                        style={{
                            background:
                                "radial-gradient(circle, rgba(255,159,10,0.45) 0%, rgba(255,107,74,0.28) 50%, rgba(255,55,95,0.16) 80%, transparent 100%)",
                        }}
                    />
                    <div className="relative z-10">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB340] mb-3">
                            Get Started
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white mb-4">
                            Explore what Kanelijo offers{" "}
                            <span className="mango-text-gradient">today</span>
                        </h2>
                        <p className="text-[#A1A1A6] max-w-2xl mx-auto mb-8 text-sm sm:text-base leading-relaxed">
                            Discover verified Properties, Stays, Study Libraries, and Personal Financing support across India.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-3">
                            <PillLink href="/properties" variant="mango" size="lg">
                                Explore Properties
                            </PillLink>
                            <PillLink
                                href="/rooms"
                                variant="primary"
                                size="lg"
                                className="bg-[#F5F5F7] text-[#0B0B0F] hover:bg-white dark:bg-[#F5F5F7] dark:text-[#0B0B0F]"
                            >
                                Explore Stay &amp; Rooms
                            </PillLink>
                            <PillLink
                                href="/referral"
                                variant="outline"
                                size="lg"
                                className="border-white/20 text-white hover:bg-white/10"
                            >
                                Join Student Community
                            </PillLink>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
