"use client";

import { Building2, BedDouble, Wallet, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function FeaturesHighlight() {
    const features = [
        {
            icon: Building2,
            color: "#FF9F0A",
            title: "Real Estate & Properties",
            desc: "Buy, sell, or rent verified homes and plots with zero brokerage.",
        },
        {
            icon: BedDouble,
            color: "#FF6B4A",
            title: "Verified Stay",
            desc: "Owner-verified student rooms and PGs with direct phone contact.",
        },
        {
            icon: Wallet,
            color: "#FF375F",
            title: "Personal Financing",
            desc: "Simple personal financing built for students and property buyers.",
        },
        {
            icon: Users,
            color: "#AF52DE",
            title: "Students & Communities",
            desc: "Libraries, coachings, study essentials, and student referral rewards.",
        },
    ];

    return (
        <section className="text-left">
            <div className="mb-8">
                <p className="text-xs font-semibold tracking-wider text-[#FF9F0A] uppercase">
                    Beyond Room Finding
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                    One ecosystem.{" "}
                    <span className="mango-text-gradient">Four core pillars.</span>
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                    Starting with rooms, now powering properties, stays, financing, and student services across India.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {features.map((f) => {
                    const Icon = f.icon;
                    return (
                        <GlassCard
                            key={f.title}
                            variant="elevated"
                            radius="md"
                            padding="md"
                            interactive
                            className="flex flex-col justify-between"
                        >
                            <div>
                                <div
                                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                                    style={{
                                        backgroundColor: `${f.color}1A`,
                                        color: f.color,
                                    }}
                                >
                                    <Icon className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">
                                    {f.title}
                                </h3>
                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                    {f.desc}
                                </p>
                            </div>
                        </GlassCard>
                    );
                })}
            </div>
        </section>
    );
}
