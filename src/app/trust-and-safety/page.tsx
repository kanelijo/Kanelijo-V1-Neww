import { ShieldCheck, MapPin, Lock, MessageCircle } from "lucide-react";

export default function TrustAndSafetyPage() {
    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-4xl mx-auto space-y-8">

                {/* Header */}
                <header className="text-center max-w-2xl mx-auto">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] mb-4">
                        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Trust &amp; Safety
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Built on clear checks &amp; direct trust
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        How we keep room discovery, property listings, and direct owner contact safe for students and owners.
                    </p>
                </header>

                {/* How We Protect You */}
                <section>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3.5">
                        How we protect you
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                            <div className="w-9 h-9 rounded-xl bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] flex items-center justify-center mb-3.5">
                                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                                Verified owners
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                Owners complete manual verification before listings are marked verified.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                            <div className="w-9 h-9 rounded-xl bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] flex items-center justify-center mb-3.5">
                                <MapPin className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                                Real locations
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                Accurate addresses are required; misleading locations are removed promptly.
                            </p>
                        </div>

                        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                            <div className="w-9 h-9 rounded-xl bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] flex items-center justify-center mb-3.5">
                                <Lock className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                                Private contact details
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                                Your personal data is never sold or shared with third-party advertisers.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Commitments & Rules */}
                <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-8">
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                            Platform commitments
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                                {
                                    title: "Free listings & zero brokerage",
                                    body: "Owners list rooms, PGs, and properties free. Students connect directly with zero broker fees.",
                                },
                                {
                                    title: "No fake listings",
                                    body: "Flagged, unavailable, or misleading listings are reviewed manually and taken down quickly.",
                                },
                                {
                                    title: "You control outreach",
                                    body: "Your phone number stays private until you choose to contact an owner.",
                                },
                                {
                                    title: "Student-first design",
                                    body: "Clear pricing, rules, and nearby landmarks instead of ad clutter.",
                                },
                            ].map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
                                >
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                                        {item.body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-6 border-t border-[var(--border-subtle)]">
                        <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                            Community rules
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                    For seekers
                                </h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed">
                                    Always visit a room in person before paying a deposit. Never send money just to view a property.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                    For owners
                                </h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed">
                                    List only properties you own or manage, with accurate photos, locations, and monthly rent.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                    What leads to removal
                                </h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed">
                                    Fake photos, asking for advance viewing fees, harassment, or sharing private user contacts.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-[var(--text-primary)] mb-1">
                                    How to report
                                </h3>
                                <p className="text-[var(--text-secondary)] leading-relaxed tabular-nums">
                                    Use the Report action on any listing or contact us below — reports are reviewed within 24 hours.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Calm Peach Support CTA */}
                <section className="rounded-2xl bg-[#FAF0E9] dark:bg-[#231B16] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-5">
                    <div className="text-center md:text-left">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1">
                            Report a Problem
                        </p>
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
                            Spotted a suspicious listing? Email{" "}
                            <a
                                href="mailto:kannelijo@gmail.com"
                                className="text-[var(--text-primary)] font-semibold underline underline-offset-4 hover:text-[#B24B2B]"
                            >
                                kannelijo@gmail.com
                            </a>{" "}
                            or message us on WhatsApp.
                        </p>
                    </div>
                    <a
                        href="https://wa.me/919179960232"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 shrink-0 rounded-full bg-[#1A1A1A] text-[#FAF9F6] hover:bg-[#2E2D2B] dark:bg-[#F3F2EE] dark:text-[#141413] dark:hover:bg-white font-semibold px-5 py-2.5 text-sm transition-colors"
                    >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>WhatsApp Support</span>
                    </a>
                </section>

            </div>
        </div>
    );
}
