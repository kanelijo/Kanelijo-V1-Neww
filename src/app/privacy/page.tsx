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
                        <Shield className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF9F0A] mb-2">
                        Legal &amp; Privacy
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] mb-2">
                        Privacy Policy
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)] tabular-nums">
                        Last Updated: {lastUpdated}
                    </p>
                    <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
                        At Kanelijo, your privacy matters to us. This policy explains what data we collect, how we use it, and the choices you have.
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
                        href="/terms"
                        className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-[var(--text-primary)] hover:border-[#FF9F0A]/40 transition-colors"
                    >
                        Terms of Service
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
