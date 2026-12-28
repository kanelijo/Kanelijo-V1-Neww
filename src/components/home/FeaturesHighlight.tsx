"use client";

import { Building2, BedDouble, BookOpen, Users } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";

export default function FeaturesHighlight() {
    const features = [
        {
            icon: BedDouble,
            color: "#FF9F0A",
            title: "Verified Rooms & PGs",
            desc: "Owner-verified rooms, hostels, and flats with direct phone contact and zero brokerage.",
        },
        {
            icon: Building2,
            color: "#FF6B4A",
            title: "Properties & Flats",
            desc: "Discover homes, plots, and rental properties directly from owners without middlemen.",
        },
        {
            icon: BookOpen,
            color: "#FF375F",
            title: "Libraries & Education",
            desc: "Quiet study libraries, coaching institutes, and everyday essentials near your campus.",
        },
        {
            icon: Users,
            color: "#AF52DE",
            title: "Student Communities",
            desc: "Area-wise WhatsApp groups, local updates, and direct UPI referral rewards.",
        },
    ];

    return (
        <section className="text-left">
            <div className="mb-8">
                <p className="text-xs font-semibold tracking-wider text-[#FF9F0A] uppercase">
                    Built Around You
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                    One calm platform.{" "}
                    <span className="mango-text-gradient">Everything for student living.</span>
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                    Starting with zero-brokerage rooms, connecting stays, properties, study spaces, and local communities across India.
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
