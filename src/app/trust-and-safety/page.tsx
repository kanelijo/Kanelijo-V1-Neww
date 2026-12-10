import { ShieldCheck, MapPin, Lock, MessageCircle } from "lucide-react";

export default function TrustAndSafetyPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4 sm:px-6 selection:bg-[#FF6B4A] selection:text-white relative overflow-hidden">
            {/* Subtle Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[760px] -translate-x-1/2 rounded-full opacity-25 blur-[110px] dark:opacity-20"
                style={{
                    background:
                        "radial-gradient(circle, rgba(255,159,10,0.4) 0%, rgba(255,107,74,0.24) 50%, transparent 100%)",
                }}
            />

            <div className="max-w-4xl mx-auto relative z-10 space-y-8 sm:space-y-10">

                {/* PolicyShell Header */}
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] mb-4">
                        <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Trust &amp; Safety
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[var(--text-primary)] mb-3 leading-[1.08]">
                        Your safety is our{" "}
                        <span className="mango-text-gradient">first priority.</span>
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
                        Kanelijo is built on trust — between students seeking rooms and owners listing them. Here is everything we do to keep this platform safe for everyone.
                    </p>
                </div>

                {/* Section: How We Protect You (3 Bento Cards) */}
                <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-4">
                        How We Protect You
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all">
                            <div className="w-10 h-10 rounded-xl bg-[#30D158]/10 text-[#30D158] flex items-center justify-center mb-4">
                                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1.5">
                                Verified owners
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                Every room owner goes through a manual verification check before their listing goes live.
                            </p>
                        </div>

                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all">
                            <div className="w-10 h-10 rounded-xl bg-[#FF375F]/10 text-[#FF375F] flex items-center justify-center mb-4">
                                <MapPin className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1.5">
                                Real locations
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                We require strict location tagging during listing. Fake addresses and misleading locations get removed immediately.
                            </p>
                        </div>

                        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-bento)] hover:border-[rgba(255,159,10,0.34)] transition-all">
                            <div className="w-10 h-10 rounded-xl bg-[#FF9F0A]/10 text-[#FF9F0A] flex items-center justify-center mb-4">
                                <Lock className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-1.5">
                                Secure data
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                Your personal information is never sold or shared with third parties. Ever. It stays between you and us.
                            </p>
                        </div>
                    </div>
                </div>

                {/* PolicyShell Card: Promises & Community Rules */}
                <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)] p-6 sm:p-10 space-y-9">
                    {/* Our Promises to You */}
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                            Platform Commitments
                        </p>
                        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-5">
                            Our Promises to You
                        </h2>
                        <div className="space-y-4">
                            {[
                                {
                                    title: "100% Free Listings",
                                    body: "We empower property owners across India by making room, PG, and property listings 100% free forever with zero brokerage. You deal directly with seekers.",
                                },
                                {
                                    title: "No fake listings",
                                    body: "We manually review flagged listings. Any room reported as misleading, unavailable, or fraudulent is removed quickly.",
                                },
                                {
                                    title: "Your phone number stays private",
                                    body: "Until you choose to contact an owner, your contact details are never visible to them. You initiate every conversation.",
                                },
                                {
                                    title: "Student-first design",
                                    body: "Every feature is built with the student in mind — not the advertiser. You are the most important person on this platform.",
                                },
                            ].map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5 flex gap-3.5 items-start"
                                >
                                    <span className="w-2 h-2 rounded-full bg-[#FF9F0A] mt-2 flex-shrink-0" />
                                    <div>
                                        <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                            {item.body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Community Rules */}
                    <div className="pt-8 border-t border-[var(--border-subtle)]">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                            Guidelines
                        </p>
                        <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)] mb-5">
                            Community Rules
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                                    For room seekers
                                </h3>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                    Always visit the room in person before paying any deposit. Never transfer money to an owner before seeing the property. Report suspicious listings immediately.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                                    For room owners
                                </h3>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                    List only properties you legally own or manage. Prices shown must match actual rent. Uploading fake photos or wrong locations will result in permanent ban.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                                    What gets you banned
                                </h3>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                    Fake listings, harassment of other users, asking for payment before room visits, sharing another user&apos;s private contact details without consent.
                                </p>
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1.5">
                                    How to report
                                </h3>
                                <p className="text-sm text-[var(--text-secondary)] leading-relaxed tabular-nums">
                                    Every listing has a &ldquo;Report&rdquo; button. Use it. Our team reviews every report within 24 hours and takes action the same day for serious violations.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Obsidian Dark CTA: Report a Problem */}
                <div className="rounded-[24px] bg-[#0B0B0F] text-[#F5F5F7] p-7 sm:p-10 border border-white/10 relative overflow-hidden shadow-[0_24px_60px_-16px_rgba(0,0,0,0.72)]">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-35 blur-[90px]"
                        style={{
                            background:
                                "radial-gradient(circle, rgba(255,159,10,0.5) 0%, rgba(255,55,95,0.25) 60%, transparent 100%)",
                        }}
                    />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="text-center md:text-left">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFB340] mb-1.5">
                                Report a Problem
                            </p>
                            <p className="text-sm sm:text-base text-[#A1A1A6] leading-relaxed max-w-xl">
                                Seen something suspicious? Got scammed? We take every report seriously. Reach us at{" "}
                                <a
                                    href="mailto:kannelijo@gmail.com"
                                    className="text-[#FF9F0A] font-semibold hover:underline"
                                >
                                    kannelijo@gmail.com
                                </a>
                                . For urgent issues, WhatsApp us — we respond rapidly.
                            </p>
                        </div>
                        <a
                            href="https://wa.me/919179960232"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 shrink-0 rounded-full bg-[#F5F5F7] text-[#0B0B0F] hover:bg-white font-semibold px-6 py-3 text-sm transition-all active:scale-[0.98]"
                        >
                            <MessageCircle className="w-4 h-4 text-[#30D158]" aria-hidden="true" />
                            <span>WhatsApp Support</span>
                        </a>
                    </div>
                </div>

            </div>
        </div>
    );
}
