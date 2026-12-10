'use client'

import Link from 'next/link'
import { MapPin, Truck } from 'lucide-react'

export default function ShippingPolicyPage() {
    const lastUpdated = 'March 29, 2026'

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--tint-peach)] border border-[#D99B84]/30 text-[#B24B2B] dark:text-[#E07A5B] mb-4">
                        <Truck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1.5">
                        Digital Delivery
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Shipping &amp; Delivery Policy
                    </h1>
                    <p className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                {/* Plain-language Summary */}
                <div className="rounded-2xl bg-[var(--tint-peach)] border border-[#D99B84]/30 p-5 sm:p-6 mb-6">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
                        Summary in plain language
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        Kanelijo is a digital platform—we do not ship physical products. Any optional account upgrades or unlocks are applied instantly online once payment clears.
                    </p>
                </div>

                {/* Full Terms */}
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-9 space-y-7">
                    <div>
                        <h2 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3">
                            Strictly Digital Services
                        </h2>
                        <ul className="space-y-2 mb-7">
                            <li className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] dark:bg-[#E07A5B] flex-shrink-0 mt-2" />
                                <span>Kanelijo provides specialized software-as-a-service (SaaS) utilities exclusively for the real estate and student community strictly via our website platform.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] dark:bg-[#E07A5B] flex-shrink-0 mt-2" />
                                <span>As our services are entirely digital and internet-based, <strong className="font-semibold text-[var(--text-primary)]">we do not ship any physical goods or deliver physical merchandise</strong> to your home, office, or listed properties.</span>
                            </li>
                        </ul>

                        <h2 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3 border-t border-[var(--border-subtle)] pt-6">
                            Digital Delivery Timelines
                        </h2>
                        <ul className="space-y-2">
                            <li className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] dark:bg-[#E07A5B] flex-shrink-0 mt-2" />
                                <span><strong className="font-semibold text-[var(--text-primary)]">Contact Unlocking:</strong> Upon a successful payment transaction by a student to reveal an owner&apos;s contact, the digital delivery is instantaneous. The obscured phone number will be immediately displayed on the exact same page.</span>
                            </li>
                            <li className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] dark:bg-[#E07A5B] flex-shrink-0 mt-2" />
                                <span className="tabular-nums"><strong className="font-semibold text-[var(--text-primary)]">Host Packages:</strong> Upon successful payment by a Room Owner to purchase a premium listing package, credits are instantly added to their Kanelijo Dashboard account within 2 to 5 seconds of the transaction clearing our payment gateway.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Footer Nav */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[var(--text-secondary)]">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        <MapPin className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                        <span>Back to Home</span>
                    </Link>
                    <Link
                        href="/refund-policy"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        Refund Policy
                    </Link>
                    <Link
                        href="/contact"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        Contact Us
                    </Link>
                </div>
            </div>
        </div>
    )
}
