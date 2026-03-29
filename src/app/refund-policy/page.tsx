'use client'

import Link from 'next/link'
import { MapPin, RefreshCcw } from 'lucide-react'

export default function RefundPolicyPage() {
    const lastUpdated = 'March 29, 2026'

    const sections = [
        {
            title: '1. Overview of Digital Services',
            content: [
                'Kanelijo operates strictly as a digital facilitation platform.',
                'Our primary transactions involve micro-payments (such as unlocking an owner\'s direct contact number) or premium listing packages for property owners.',
                'Because our services grant immediate access to digital information, all completed transactions are final.',
            ]
        },
        {
            title: '2. Non-Refundable Transactions',
            content: [
                'Once a student pays to unlock a room owner\'s direct contact information, the transaction is non-refundable. The service is considered "delivered" the moment the phone number is revealed on the screen.',
                'Premium packages or listing fees purchased by property owners are non-refundable once the property listing is actively published on our public web servers.',
                'Kanelijo is not responsible for any direct financial arrangements, rent payments, or security deposits made between Students and Property Owners outside of our platform. We cannot refund rent.',
            ]
        },
        {
            title: '3. Exceptions & Technical Failures',
            content: [
                'If you successfully complete a payment but a technical error prevents the platform from fulfilling the service (e.g., your bank is charged but the owner contact remains locked), you are fully eligible for a refund.',
                'To claim a refund for a technical failure, you must contact our support team at kannelijo@gmail.com within 7 days of the transaction.',
                'You must provide your Kanelijo account email, the Room ID you were attempting to access, and your Razorpay transaction reference number.',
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
                'Deleting your account does not retroactively refund previous micro-transactions.',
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
