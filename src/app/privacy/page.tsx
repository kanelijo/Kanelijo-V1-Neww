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
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl shadow-lg shadow-[#E83A30]/20 mb-5">
                        <Shield className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">Privacy Policy</h1>
                    <p className="text-gray-500 font-medium">Last Updated: {lastUpdated}</p>
                    <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
                        At Kanelijo, your privacy matters to us. This policy explains what data we collect, how we use it, and the choices you have.
                    </p>
                </div>

                {/* Content */}
                <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 p-8 sm:p-12 space-y-10">
                    {sections.map((section, i) => (
                        <div key={i} className={i > 0 ? 'pt-8 border-t border-gray-100' : ''}>
                            <h2 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h2>
                            <ul className="space-y-3">
                                {section.content.map((point, j) => (
                                    <li key={j} className="flex gap-3 text-gray-600 leading-relaxed">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Footer Nav */}
                <div className="mt-10 text-center flex flex-wrap justify-center gap-4 text-sm font-semibold text-gray-500">
                    <Link href="/" className="hover:text-[#E83A30] transition-colors flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" /> Back to Home
                    </Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/terms" className="hover:text-[#E83A30] transition-colors">Terms of Service</Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/contact" className="hover:text-[#E83A30] transition-colors">Contact Us</Link>
                </div>
            </div>
        </div>
    )
}
