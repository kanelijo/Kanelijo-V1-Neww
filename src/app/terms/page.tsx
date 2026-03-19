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
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl shadow-lg shadow-[#E83A30]/20 mb-5">
                        <FileText className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">Terms of Service</h1>
                    <p className="text-gray-500 font-medium">Last Updated: {lastUpdated}</p>
                    <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
                        Please read these terms carefully before using Kanelijo. By using our platform, you agree to be bound by the following rules.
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
                    <Link href="/privacy" className="hover:text-[#E83A30] transition-colors">Privacy Policy</Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/contact" className="hover:text-[#E83A30] transition-colors">Contact Us</Link>
                </div>
            </div>
        </div>
    )
}
