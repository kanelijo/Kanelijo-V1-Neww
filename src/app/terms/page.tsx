'use client'

import Link from 'next/link'
import { MapPin, FileText } from 'lucide-react'

export default function TermsOfServicePage() {
    const lastUpdated = 'March 19, 2026'

    const sections = [
        {
            title: '1. Acceptance of Terms',
            content: [
                'By accessing or using Kanelijo ("the Platform"), you agree to be bound by these Terms of Service.',
                'If you do not agree with any part of these terms, you must not use the Platform.',
                'We reserve the right to update these terms at any time. Continued use of the Platform constitutes acceptance.',
            ]
        },
        {
            title: '2. Who Can Use Kanelijo',
            content: [
                'You must be at least 18 years of age to use Kanelijo.',
                'You must provide accurate information when creating an account.',
                'One person may only maintain one account. Duplicate accounts may be removed.',
                'By registering, you confirm you are legally allowed to enter into binding agreements.',
            ]
        },
        {
            title: '3. Room Owners — Listing Rules',
            content: [
                'You must be the legal owner or authorized representative of any property you list.',
                'All listing information (photos, rent, description, location) must be accurate and up-to-date.',
                'You must not list a property that is already occupied without reflecting its current status.',
                'Fake, misleading, or fraudulent listings will result in immediate account suspension.',
                'You are responsible for ensuring listed rooms meet basic habitability and safety standards.',
                'Kanelijo reserves the right to remove any listing at our discretion.',
            ]
        },
        {
            title: '4. Students / Seekers — Usage Rules',
            content: [
                'Contact information provided by Kanelijo (owner phone numbers) must only be used for legitimate room inquiries.',
                'Harassment, spam, or misuse of contact information is strictly prohibited.',
                'Booking requests must be genuine; false inquiries harm our community of owners.',
                'Once a room is booked or rented, any disputes between students and owners are the responsibility of the parties involved. Kanelijo facilitates connections only and is not a party to any rental agreement.',
            ]
        },
        {
            title: '5. Payments & Transactions',
            content: [
                'Kanelijo does not process or facilitate any payments between owners and students.',
                'All rental payments are made directly between the student and the room owner.',
                'Kanelijo is not responsible for any financial disputes, losses, or failed transactions.',
                'We strongly recommend verifying a property in person before making any payment.',
            ]
        },
        {
            title: '6. Prohibited Activities',
            content: [
                'Using Kanelijo for any illegal purpose or in violation of applicable local laws.',
                'Posting content that is abusive, offensive, defamatory, or discriminatory.',
                'Attempting to hack, scrape, or disrupt the Platform or its infrastructure.',
                'Impersonating any person or entity, or misrepresenting your affiliation.',
                'Circumventing our systems to contact users outside the Platform in an unsolicited manner.',
            ]
        },
        {
            title: '7. Intellectual Property',
            content: [
                'All content on Kanelijo (logos, design, code, text) is owned by Kanelijo and protected by copyright.',
                'You may not reproduce, distribute, or create derivative works without our written permission.',
                'By uploading photos or content to Kanelijo, you grant us a non-exclusive license to display and use that content on the Platform.',
            ]
        },
        {
            title: '8. Disclaimers & Limitation of Liability',
            content: [
                'Kanelijo is a listing and discovery platform. We do not verify the accuracy of every listing.',
                'We are not liable for any damages arising from your use of the Platform, including rental disputes, property misrepresentation, or personal safety issues.',
                'The Platform is provided "as is" without warranties of any kind, express or implied.',
                'Our maximum liability to you for any claim is limited to ₹1,000 (one thousand rupees).',
            ]
        },
        {
            title: '9. Account Termination',
            content: [
                'We reserve the right to suspend or terminate any account that violates these Terms.',
                'You may delete your account at any time by contacting us at kannelijo@gmail.com.',
                'Upon termination, your listings and data will be removed from public view.',
            ]
        },
        {
            title: '10. Governing Law',
            content: [
                'These Terms are governed by the laws of India.',
                'Any disputes shall be subject to the exclusive jurisdiction of the courts in Sehore, Madhya Pradesh.',
            ]
        },
        {
            title: '11. Contact',
            content: [
                'For questions about these Terms, please contact us at:',
                'Email: kannelijo@gmail.com',
                'Address: Kanelijo, Sehore, Madhya Pradesh, 466115',
            ]
        },
    ]

    return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--tint-peach)] border border-[#D99B84]/30 text-[#B24B2B] dark:text-[#E07A5B] mb-4">
                        <FileText className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1.5">
                        Terms &amp; Guidelines
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Terms of Service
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
                    <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        <li>Kanelijo connects students and owners directly; we are not a broker or landlord.</li>
                        <li>Owners must post real rooms with accurate pricing; fake listings are removed.</li>
                        <li>Always inspect a room in person before paying rent or a security deposit.</li>
                    </ul>
                </div>

                {/* Full Terms */}
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-9 space-y-7">
                    {sections.map((section, i) => (
                        <div key={i} className={i > 0 ? 'pt-6 border-t border-[var(--border-subtle)]' : ''}>
                            <h2 className="text-base sm:text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)] mb-3">
                                {section.title}
                            </h2>
                            <ul className="space-y-2">
                                {section.content.map((point, j) => (
                                    <li key={j} className="flex gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#B24B2B] dark:bg-[#E07A5B] flex-shrink-0 mt-2" />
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        <MapPin className="w-3.5 h-3.5 text-[#B24B2B] dark:text-[#E07A5B]" aria-hidden="true" />
                        <span>Back to Home</span>
                    </Link>
                    <Link
                        href="/privacy"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        Privacy Policy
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
