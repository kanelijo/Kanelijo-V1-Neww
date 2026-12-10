"use client";

import { ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { PillLink } from "@/components/ui/PillButton";

export default function ReferralPromo() {
    return (
        <section className="rounded-[24px] bg-[#0B0B0F] text-[#F5F5F7] p-8 md:p-12 border border-white/10 relative overflow-hidden shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)]">
            {/* Ambient Mango glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-0 h-[320px] w-[480px] -translate-y-1/2 rounded-full opacity-20 blur-[110px]"
                style={{
                    background:
                        "radial-gradient(circle, #FF9F0A 0%, #FF6B4A 45%, #AF52DE 85%, transparent 100%)",
                }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
                <div className="lg:col-span-3 space-y-5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF9F0A]/15 border border-[#FF9F0A]/30 text-[#FFB340] text-xs font-semibold uppercase tracking-wider">
                        <span>#kanelijocommunity · Referral Program</span>
                    </div>

                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] text-white leading-tight">
                        Grow our student community and{" "}
                        <span className="mango-text-gradient">earn real payouts.</span>
                    </h2>

                    <p className="text-[#A1A1A6] text-sm md:text-base leading-relaxed max-w-xl">
                        Help students and owners list verified stays and properties on Kanelijo, complete verification milestones, and earn cash payouts directly to your UPI or PhonePe wallet.
                    </p>

                    <div className="flex flex-wrap gap-3 pt-2">
                        <PillLink href="/referral" variant="mango" size="md">
                            <span>Start Earning Now</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </PillLink>
                        <PillLink
                            href="/help"
                            variant="outline"
                            size="md"
                            className="border-white/20 text-white hover:bg-white/10"
                        >
                            How it works
                        </PillLink>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-[#15151A]/90 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-sm tracking-tight text-white flex items-center gap-2">
                        <Zap className="h-4 w-4 text-[#FF9F0A]" aria-hidden="true" />
                        <span>Milestone Ladder</span>
                    </h3>

                    <div className="space-y-3 pt-1">
                        {[
                            { label: "1st Verified Listing", reward: "Earn ₹5" },
                            { label: "2nd Verified Listing", reward: "Earn ₹10 total" },
                            { label: "3rd Verified Listing", reward: "Earn ₹12 total" },
                            { label: "5th Verified Listing", reward: "Earn ₹25 total" },
                            { label: "10th Verified Listing", reward: "Earn ₹100 total", highlight: true },
                        ].map((row, idx, arr) => (
                            <div
                                key={row.label}
                                className={`flex items-center justify-between text-xs ${
                                    idx < arr.length - 1 ? "border-b border-white/10 pb-2.5" : ""
                                }`}
                            >
                                <span className={row.highlight ? "text-white font-semibold" : "text-[#A1A1A6]"}>
                                    {row.label}
                                </span>
                                <span className="tabular-nums font-semibold text-[#30D158]">
                                    {row.reward}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2 text-[11px] text-[#98989F] font-semibold uppercase tracking-wider">
                        <ShieldCheck className="h-4 w-4 text-[#30D158] flex-shrink-0" aria-hidden="true" />
                        <span>Manually Verified &amp; Released to UPI</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
