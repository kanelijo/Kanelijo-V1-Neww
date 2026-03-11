'use client'

import { useState } from 'react'
import { Plus, Minus, HeartHandshake, FileQuestion, BookOpen } from 'lucide-react'
import Image from 'next/image'

export default function HelpPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0)

    const faqs = [
        {
            q: "How do I list my property?",
            a: "Simply click on 'List Room' in the top navigation bar. You'll need to create an account first, then you can fill out our 4-step form with your property details, pricing, and amenities."
        },
        {
            q: "Is Kanelijo free to use?",
            a: "Yes! Kanelijo is completely free for students to browse and contact owners. For owners, listing your first 3 properties is currently 100% free."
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
        <div className="bg-gray-50 min-h-screen pb-24 pt-32">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-6">
                        Help & Support
                    </h1>
                    <p className="text-xl text-gray-600">
                        Everything you need to know about using Kanelijo. Find answers to common questions or support our mission.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                    {/* Left Column: FAQs & Guides */}
                    <div className="lg:col-span-2 space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <FileQuestion className="w-6 h-6 text-blue-600" /> Frequently Asked Questions
                            </h2>
                            <div className="space-y-4">
                                {faqs.map((faq, idx) => (
                                    <div
                                        key={idx}
                                        className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 ${openFaq === idx ? 'border-blue-200 shadow-md' : 'border-gray-200 hover:border-blue-100'}`}
                                    >
                                        <button
                                            onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                            className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none"
                                        >
                                            <span className="font-bold text-gray-900 text-lg pr-4">{faq.q}</span>
                                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openFaq === idx ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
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

                        {/* Resource Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8">
                            <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-lg shadow-blue-600/20 hover:-translate-y-1 transition-transform">
                                <BookOpen className="w-8 h-8 mb-4 text-blue-200" />
                                <h3 className="text-xl font-bold mb-2">Student Guide</h3>
                                <p className="text-blue-100 text-sm mb-6">Learn how to spot scams, negotiate rent, and find the best PG in Sehore.</p>
                                <button className="px-4 py-2 bg-white text-blue-600 font-bold rounded-xl text-sm">Read Guide &rarr;</button>
                            </div>
                            <div className="bg-gray-900 p-8 rounded-3xl text-white shadow-lg hover:-translate-y-1 transition-transform">
                                <BookOpen className="w-8 h-8 mb-4 text-gray-400" />
                                <h3 className="text-xl font-bold mb-2">Owner Handbook</h3>
                                <p className="text-gray-400 text-sm mb-6">Tips on taking great photos, writing descriptions, and managing tenants.</p>
                                <button className="px-4 py-2 bg-gray-800 text-white font-bold rounded-xl text-sm border border-gray-700">Read Guide &rarr;</button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Donation / Support Us */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 sticky top-24 text-center">
                            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <HeartHandshake className="w-8 h-8" />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mb-2">Support Our Mission</h2>
                            <p className="text-gray-600 text-sm mb-8 leading-relaxed">
                                Kanelijo is built by a small team dedicated to making student housing easy and transparent. If you love what we do, consider buying us a coffee!
                            </p>

                            {/* QR Code Container */}
                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 mb-8 inline-block">
                                {/* Replace src with actual UPI QR code image when ready */}
                                <div className="w-48 h-48 bg-white border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center mx-auto relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-blue-50/80 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <p className="text-blue-800 font-bold text-sm">Scan to Pay via UPI</p>
                                    </div>
                                    <Image
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=kanelijo@upi&pn=Kanelijo&cu=INR"
                                        alt="UPI Donation QR Code"
                                        width={180}
                                        height={180}
                                        className="opacity-50 group-hover:opacity-10 transition-opacity" // Dimming placeholder
                                    />
                                    {/* Placeholder text for missing real QR */}
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-4 text-center group-hover:hidden">
                                        <p className="text-xs font-semibold text-gray-500">QR Code<br />Placeholder</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 font-mono mt-4">UPI: support@kanelijo</p>
                            </div>

                            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-4 py-4 transition-all shadow-md shadow-blue-600/20">
                                Share Kanelijo with Friends
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}
