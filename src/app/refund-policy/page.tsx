'use client'

import Link from 'next/link'
import { MapPin, RefreshCcw } from 'lucide-react'

export default function RefundPolicyPage() {
    const lastUpdated = 'December 7, 2026'

    const sections = [
        {
            title: '1. Overview of Free Listings & Digital Services',
            content: [
                'Kanelijo operates as a zero-brokerage digital discovery platform where browsing, contacting owners, and listing rooms or properties are 100% free.',
                'Optional paid services on Kanelijo are limited to voluntary Sponsored Listing upgrades (such as pinning a Library or Shop listing) and optional community support contributions.',
                'Because digital visibility and sponsored placements are activated immediately upon confirmation, completed digital transactions are generally final.',
            ]
        },
        {
            title: '2. Non-Refundable Digital Upgrades & Contributions',
            content: [
                'Optional Sponsored Placement packages purchased for Libraries or Shops are non-refundable once the sponsorship badge and priority ranking are activated on our servers.',
                'Voluntary community support contributions made to help keep Kanelijo free are final and non-refundable.',
                'Kanelijo is not responsible for any direct financial arrangements, rent payments, or security deposits made between Seekers and Property Owners outside of our platform. We cannot refund rent or deposits.',
            ]
        },
        {
            title: '3. Exceptions & Technical Failures',
            content: [
                'If you complete a payment for an optional Sponsored Placement upgrade and a technical error prevents your upgrade from activating (e.g., your bank is charged but the sponsored status does not apply), you are fully eligible for a refund.',
                'To claim a refund for a technical failure, you must contact our support team at kannelijo@gmail.com within 7 days of the transaction.',
                'You must provide your Kanelijo account email, the listing ID, and your UPI / Razorpay transaction reference number.',
            ]
        },
        {
            title: '4. Refund Processing Time',
            content: [
                'Once a valid refund request is approved by our team, it will be automatically routed back to your original payment method (UPI, Credit Card, or Net Banking).',
                'Please allow 5 to 7 working days for the credited amount to reflect in your bank account, depending on your bank\'s processing speeds.',
            ]
        },
        {
            title: '5. Cancellations',
            content: [
                'You may cancel or delete your Kanelijo account at any time seamlessly from your dashboard.',
                'Deleting your account does not retroactively refund completed optional upgrade purchases.',
                'Kanelijo reserves the right to cancel or ban accounts engaged in spam or fraudulent property listings with zero refund provided.',
            ]
        },
    ]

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
                        <RefreshCcw className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Billing &amp; Refunds
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Cancellation &amp; Refund Policy
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] tabular-nums">
                        Last Updated: {lastUpdated}
                    </p>
                    <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
                        Please review our policies regarding digital service charges and the conditions under which a refund may be issued.
                    </p>
                </div>

                {/* PolicyShell Content */}
                <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-bento)] p-6 sm:p-10 space-y-8">
                    {sections.map((section, i) => (
                        <div key={i} className={i > 0 ? 'pt-7 border-t border-[var(--border-subtle)]' : ''}>
                            <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3.5">
                                {section.title}
                            </h2>
                            <ul className="space-y-2.5">
                                {section.content.map((point, j) => (
                                    <li key={j} className="flex gap-3 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF9F0A] flex-shrink-0 mt-2" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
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
                        href="/privacy"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[#FF9F0A]/40 transition-colors"
                    >
                        Privacy Policy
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
