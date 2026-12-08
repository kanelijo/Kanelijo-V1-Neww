"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function ExpansionPlan() {
    return (
        <GlassCard variant="elevated" radius="lg" padding="none" className="relative text-center p-8 sm:p-12 md:p-16">
            <div className="absolute inset-0 pointer-events-none opacity-15 dark:opacity-10">
                <Image
                    src="/expansion-map.webp"
                    alt="Kanelijo expanding across India"
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 768px) 100vw, 1200px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-surface)] via-[var(--bg-surface)]/80 to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col items-center max-w-2xl mx-auto">
                <div className="w-11 h-11 rounded-xl bg-[#FF9F0A]/15 text-[#FF9F0A] flex items-center justify-center mb-4">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>

                <p className="text-xs font-semibold tracking-wider uppercase text-[#FF6B4A] mb-2">
                    Growing Across India
                </p>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-4">
                    Properties, Stay &amp; Financing across{" "}
                    <span className="mango-text-gradient">India.</span>
                </h2>

                <p className="text-base sm:text-lg text-[var(--text-secondary)] font-normal leading-relaxed mb-6">
                    From our initial room-finding foundation to nationwide Real Estate, Personal Financing, and Student Services — Kanelijo connects every city, campus, and neighborhood.
                </p>

                <div className="inline-flex items-center gap-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-5 py-2 rounded-full text-[var(--text-primary)] font-medium text-xs tracking-wide shadow-2xs">
                    <span>Growing Nationwide</span>
                    <span>🇮🇳</span>
                </div>
            </div>
        </GlassCard>
    );
}
