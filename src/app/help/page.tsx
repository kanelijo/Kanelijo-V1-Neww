'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
    Search,
    BookOpen,
    MessageCircle,
    Shield,
    Phone,
    Mail,
    ChevronDown,
    ChevronUp,
    FileQuestion,
    ArrowRight,
    FileText,
    Plus,
    Minus,
    HeartHandshake,
    Coffee
} from 'lucide-react'
import Link from 'next/link'

export default function HelpPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0)

    const faqs = [
        {
            q: "How do I list my property?",
            a: "Simply click on 'List Room' in the top navigation bar. You'll need to create an account first, then you can fill out our 4-step form with your property details, pricing, and amenities."
        },
        {
            q: "Is Kanelijo free to use?",
            a: "Yes! Kanelijo is completely free for students to browse and contact owners. For owners, you can list your first 2 properties directly on the platform for free."
        },
        {
            q: "How do I contact an owner?",
            a: "When viewing a room's details, you'll see a 'Contact Owner' button. Clicking this will reveal the owner's phone number or allow you to send them a direct message."
        },
        {
            q: "What does 'Verified Listing' mean?",
            a: "A verified listing means our team has manually checked the property details and the owner's identity to ensure the listing is legitimate, reducing the risk of scams."
        },
        {
            q: "Can I save rooms to view later?",
            a: "Yes! Click the 'Heart' icon on any room card. You can view all your saved properties in your personal Dashboard after logging in."
        }
    ]

    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-6">
                        Help & Support
                    </h1>
                    <p className="text-xl text-gray-600">
                        Everything you need to know about using Kanelijo. Find answers to common questions or support our mission.
                    </p>
                </div>

                {/* ====== SECTION 1: Support & QR Code (TOP) ====== */}
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 mb-12">
                    
                    <div className="flex-1 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-600 px-4 py-2 rounded-full font-bold text-sm mb-6">
                            <HeartHandshake className="w-4 h-4" />
                            Support Our Mission
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 tracking-tight">
                            Help Us Keep Kanelijo Free.
                        </h2>
                        <p className="text-gray-600 leading-relaxed mb-8">
                            Kanelijo is built by a small team dedicated to making student housing easy and transparent. We allow owners to list 2 rooms freely. If our platform helped you, consider supporting us to keep the servers running!
                        </p>
                        <button className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-md shadow-[#E83A30]/20 flex items-center justify-center gap-3 w-full md:w-auto mx-auto md:mx-0 active:scale-95">
                            <Coffee className="w-5 h-5" />
                            Donate / Pay as you like
                        </button>
                    </div>

                    <div className="flex-shrink-0 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 flex flex-col items-center">
                        <div className="relative w-48 h-48 mb-4">
                            <Image
                                src="/qr-code.jpeg"
                                alt="Donation QR Code"
                                fill
                                className="object-contain rounded-xl"
                            />
                        </div>
                        <p className="text-sm font-bold text-gray-500 text-center">
                            Scan to Donate via UPI
                        </p>
                    </div>
                </div>

                {/* Resources Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                            <BookOpen className="w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">Student Guide</h3>
                        <p className="text-gray-600 mb-6">
                            Master the art of finding PGs in Sehore. Learn how to spot scams, negotiate rent, and find the best locations.
                        </p>
                        <Link href="/help/student-guide" className="inline-flex items-center text-blue-600 font-bold hover:gap-2 transition-all">
                            Read Guide <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                        <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                            <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">Owner Handbook</h3>
                        <p className="text-gray-600 mb-6">
                            Everything you need to know about managing your property, from taking great photos to managing tenants.
                        </p>
                        <Link href="/help/owner-handbook" className="inline-flex items-center text-orange-600 font-bold hover:gap-2 transition-all">
                            Read Handbook <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                </div>
{/* ====== SECTION 2: FAQ (BOTTOM) ====== */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <FileQuestion className="w-6 h-6 text-[#E83A30]" /> Frequently Asked Questions
                    </h2>
                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div
                                key={idx}
                                className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 ${openFaq === idx ? 'border-[#E83A30]/30 shadow-md' : 'border-gray-200 hover:border-[#E83A30]/20'}`}
                            >
                                <button
                                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                                >
                                    <span className="font-bold text-gray-900 text-lg pr-4">{faq.q}</span>
                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openFaq === idx ? 'bg-[#E83A30]/10 text-[#E83A30]' : 'bg-gray-100 text-gray-400'}`}>
                                        {openFaq === idx ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                                    </div>
                                </button>
                                <div
                                    className={`px-6 pb-6 text-gray-600 leading-relaxed overflow-hidden transition-all duration-300 ${openFaq === idx ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0 pb-0'}`}
                                >
                                    <p className="border-t border-gray-100 pt-4 mt-2">{faq.a}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    )
}
