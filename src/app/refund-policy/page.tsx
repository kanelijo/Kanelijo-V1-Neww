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
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl shadow-lg shadow-[#E83A30]/20 mb-5">
                        <RefreshCcw className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">Cancellation & Refund Policy</h1>
                    <p className="text-gray-500 font-medium">Last Updated: {lastUpdated}</p>
                    <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
                        Please review our policies regarding digital service charges and the conditions under which a refund may be issued.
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
