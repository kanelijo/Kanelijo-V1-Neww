import Link from 'next/link'
import { Shield, Coins, MapPin, ArrowLeft } from 'lucide-react'

export default function StudentGuidePage() {
    return (
        <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-screen py-10 sm:py-14 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                <Link
                    href="/help"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors mb-7"
                >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                    <span>Back to Help</span>
                </Link>

                <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-2">
                        Student Guide
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-3">
                        Finding a safe student room
                    </h1>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                        A quick checklist for inspecting rooms, avoiding scams, and negotiating fair rent.
                    </p>
                </div>

                {/* Quick Jump Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {[
                        { href: '#scam-prevention', label: 'Scam prevention' },
                        { href: '#rent-negotiation', label: 'Rent negotiation' },
                        { href: '#best-areas', label: 'Areas in Sehore' },
                    ].map((pill) => (
                        <a
                            key={pill.href}
                            href={pill.href}
                            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                        >
                            {pill.label}
                        </a>
                    ))}
                </div>

                <div className="space-y-5">
                    {/* Scam Prevention */}
                    <section id="scam-prevention" className="bg-[var(--bg-surface)] p-6 rounded-2xl border border-[var(--border-subtle)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] rounded-xl flex items-center justify-center shrink-0">
                                <Shield className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Spot &amp; avoid scams
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            {[
                                {
                                    title: 'Never pay before visiting',
                                    body: 'Skip any listing asking for a "gate pass" or booking fee just to view the room.',
                                },
                                {
                                    title: 'Verify the owner',
                                    body: 'Confirm owner ID and rental terms in person before handing over any security deposit.',
                                },
                                {
                                    title: 'Watch out for stock photos',
                                    body: 'Always inspect the room yourself rather than trusting polished or suspiciously cheap photos.',
                                },
                            ].map((item) => (
                                <div key={item.title} className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4">
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">{item.title}</h3>
                                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{item.body}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Rent Negotiation */}
                    <section id="rent-negotiation" className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] rounded-xl flex items-center justify-center shrink-0">
                                <Coins className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Negotiating rent
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[var(--text-secondary)]">
                            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                                <h3 className="font-semibold text-[var(--text-primary)] text-sm mb-1">
                                    Longer stay
                                </h3>
                                <p className="text-xs sm:text-sm leading-relaxed tabular-nums">
                                    Committing for 10–12 months often gives room for a 5–10% monthly discount.
                                </p>
                            </div>
                            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl">
                                <h3 className="font-semibold text-[var(--text-primary)] text-sm mb-1">
                                    Group move-ins
                                </h3>
                                <p className="text-xs sm:text-sm leading-relaxed">
                                    Taking two or more beds or rooms together makes owners more open to lower deposits.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Best Areas */}
                    <section id="best-areas" className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#FBF6EA] dark:bg-[#272115] text-[#9A6B16] dark:text-[#DEC07D] rounded-xl flex items-center justify-center shrink-0">
                                <MapPin className="w-5 h-5" aria-hidden="true" />
                            </div>
                            <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                                Popular areas in Sehore
                            </h2>
                        </div>
                        <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl bg-[var(--bg-canvas)] overflow-hidden">
                            <div className="flex justify-between items-center p-4 gap-3">
                                <div>
                                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">Near Kotra Road</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Close to main colleges and study libraries</p>
                                </div>
                                <span className="px-3 py-1 bg-[#FAF0E9] dark:bg-[#231B16] text-[#B24B2B] dark:text-[#E07A5B] rounded-full text-xs font-semibold shrink-0">
                                    Top Choice
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-4 gap-3">
                                <div>
                                    <h3 className="font-semibold text-sm text-[var(--text-primary)]">Englishpura</h3>
                                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">Quiet neighborhood suited for exam prep</p>
                                </div>
                                <span className="px-3 py-1 bg-[#EEF3ED] dark:bg-[#192018] text-[#4B6B46] dark:text-[#81A97B] rounded-full text-xs font-semibold shrink-0">
                                    Budget Friendly
                                </span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    )
}
