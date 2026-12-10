'use client'

import Link from 'next/link'
import { MapPin, Truck } from 'lucide-react'

export default function ShippingPolicyPage() {
    const lastUpdated = 'March 29, 2026'

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4 sm:px-6 selection:bg-[#FF6B4A] selection:text-white relative overflow-hidden">
            {/* Subtle Mango ambient radial aura */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full opacity-25 blur-[100px] dark:opacity-20"
                style={{
                    background:
                        'radial-gradient(circle, rgba(255,159,10,0.38) 0%, rgba(255,107,74,0.22) 50%, transparent 100%)',
                }}
            />

            <div className="relative max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-10 sm:mb-12">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FF9F0A]/10 border border-[#FF9F0A]/25 text-[#FF9F0A] mb-4">
                        <Truck className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Digital Delivery
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Shipping &amp; Delivery Policy
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] tabular-nums">
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                {/* PolicyShell Content */}
                <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)] p-6 sm:p-10 space-y-8">
                    <div>
                        <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3.5">
                            Strictly Digital Services
                        </h2>
                        <ul className="space-y-2.5 mb-8">
                            <li className="flex gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] flex-shrink-0 mt-2" />
                                <span>Kanelijo provides specialized software-as-a-service (SaaS) utilities exclusively for the real estate and student community strictly via our website platform.</span>
                            </li>
                            <li className="flex gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] flex-shrink-0 mt-2" />
                                <span>As our services are entirely digital and internet-based, <strong className="font-semibold text-[var(--text-primary)]">we do not ship any physical goods or deliver physical merchandise</strong> to your home, office, or listed properties.</span>
                            </li>
                        </ul>

                        <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3.5 border-t border-[var(--border-subtle)] pt-7">
                            Digital &ldquo;Delivery&rdquo; Timelines
                        </h2>
                        <ul className="space-y-2.5">
                            <li className="flex gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] flex-shrink-0 mt-2" />
                                <span><strong className="font-semibold text-[var(--text-primary)]">Contact Unlocking:</strong> Upon a successful payment transaction by a student to reveal an owner&apos;s contact, the digital delivery is instantaneous. The obscured phone number will be immediately displayed on the exact same page.</span>
                            </li>
                            <li className="flex gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] flex-shrink-0 mt-2" />
                                <span className="tabular-nums"><strong className="font-semibold text-[var(--text-primary)]">Host Packages:</strong> Upon successful payment by a Room Owner to purchase a premium listing package, credits are instantly added to their Kanelijo Dashboard account within 2 to 5 seconds of the transaction clearing our payment gateway.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Footer Nav */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-[var(--text-secondary)]">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[#FF9F0A]/40 transition-colors"
                    >
                        <MapPin className="w-3.5 h-3.5 text-[#FF9F0A]" aria-hidden="true" />
                        <span>Back to Home</span>
                    </Link>
                    <Link
                        href="/refund-policy"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[#FF9F0A]/40 transition-colors"
                    >
                        Refund Policy
                    </Link>
                    <Link
                        href="/contact"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[#FF9F0A]/40 transition-colors"
                    >
                        Contact Us
                    </Link>
                </div>
            </div>
        </div>
    )
}
