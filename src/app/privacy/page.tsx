'use client'

import Link from 'next/link'
import { MapPin, Shield } from 'lucide-react'

export default function PrivacyPolicyPage() {
    const lastUpdated = 'March 19, 2026'

    const sections = [
        {
            title: '1. Information We Collect',
            content: [
                'When you create an account, we collect your full name, email address, phone number, and the role you select (Student/Seeker or Room Owner).',
                'When you list a room, we collect property details such as title, description, address, photos, and rent amount.',
                'When you submit an inquiry or booking request, we store the message and contact details exchanged.',
                'When you contact us via the Contact page, we store your name, email, subject, and message.',
                'We may also collect anonymous usage data such as pages visited and device type to improve our service.',
            ]
        },
        {
            title: '2. How We Use Your Information',
            content: [
                'To provide and maintain the Kanelijo platform and its core features.',
                'To connect students and room seekers with property owners.',
                'To display your contact information (phone number) to relevant parties during inquiries — only when an inquiry is made.',
                'To send account-related emails such as OTP codes and booking notifications.',
                'To respond to messages sent via our Contact Us page.',
                'To improve our services based on usage analytics.',
            ]
        },
        {
            title: '3. Data Sharing',
            content: [
                'We do not sell, rent, or trade your personal information to any third parties.',
                'Your phone number is shared only with the specific room owner or student you initiate contact with.',
                'We use Supabase as our data infrastructure provider; your data is stored securely under their platform.',
                'We use Cloudinary for image storage. Images uploaded are stored on their servers.',
                'We may disclose data if required by law or to protect the safety of our users.',
            ]
        },
        {
            title: '4. Data Storage & Security',
            content: [
                'All data is stored securely using Supabase, which is built on PostgreSQL with row-level security.',
                'Passwords are never stored in plain text; authentication is handled by Supabase Auth.',
                'While we take reasonable security measures, no system is 100% secure. Please use strong passwords.',
                'We retain your data for as long as your account is active. You may request deletion at any time.',
            ]
        },
        {
            title: '5. Your Rights',
            content: [
                'You can update your profile information at any time from your Dashboard.',
                'You may request a copy of your personal data by contacting us at kannelijo@gmail.com.',
                'You may request deletion of your account and all associated data at any time.',
                'You can opt out of non-essential communications by contacting us directly.',
            ]
        },
        {
            title: '6. Cookies',
            content: [
                'Kanelijo uses cookies for authentication sessions and to keep you logged in.',
                'We do not use third-party advertising cookies.',
                'You can disable cookies in your browser settings, but some features may not function correctly.',
            ]
        },
        {
            title: '7. Children\'s Privacy',
            content: [
                'Kanelijo is not intended for users under the age of 18.',
                'We do not knowingly collect personal information from minors.',
                'If you believe a minor has submitted data, please contact us immediately.',
            ]
        },
        {
            title: '8. Changes to This Policy',
            content: [
                'We may update this Privacy Policy occasionally. When we do, we will update the "Last Updated" date at the top of this page.',
                'Continued use of Kanelijo after changes constitutes your acceptance of the updated policy.',
                'For significant changes, we may notify you via email.',
            ]
        },
        {
            title: '9. Contact Us',
            content: [
                'If you have any questions about this Privacy Policy, please reach out to us at:',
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
                        <Shield className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B24B2B] dark:text-[#E07A5B] mb-1.5">
                        Legal &amp; Privacy
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Privacy Policy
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
                        <li>We only collect what is needed to list rooms, verify users, and pass inquiries.</li>
                        <li>We never sell or rent your phone number or personal details.</li>
                        <li>You can edit or request deletion of your account data anytime at kannelijo@gmail.com.</li>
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
                        href="/terms"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                    >
                        Terms of Service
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
