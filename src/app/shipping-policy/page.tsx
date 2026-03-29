'use client'

import Link from 'next/link'
import { MapPin, Truck } from 'lucide-react'

export default function ShippingPolicyPage() {
    const lastUpdated = 'March 29, 2026'

    return (
        <div className="bg-gray-50 min-h-screen pb-24 pt-28">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-2xl shadow-lg shadow-[#E83A30]/20 mb-5">
                        <Truck className="w-7 h-7 text-white" />
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-3">Shipping & Delivery Policy</h1>
                    <p className="text-gray-500 font-medium">Last Updated: {lastUpdated}</p>
                </div>

                {/* Content */}
                <div className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100 p-8 sm:p-12 space-y-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Strictly Digital Services</h2>
                        <ul className="space-y-3 mb-8">
                            <li className="flex gap-3 text-gray-600 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span>Kanelijo provides specialized software-as-a-service (SaaS) utilities exclusively for the real estate and student community strictly via our website platform.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span>As our services are entirely digital and internet-based, <strong>we do not ship any physical goods or deliver physical merchandise</strong> to your home, office, or listed properties.</span>
                            </li>
                        </ul>

                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-t border-gray-100 pt-8">Digital "Delivery" Timelines</h2>
                        <ul className="space-y-3">
                            <li className="flex gap-3 text-gray-600 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Contact Unlocking:</strong> Upon a successful payment transaction by a student to reveal an owner's contact, the digital delivery is instantaneous. The obscured phone number will be immediately displayed on the exact same page.</span>
                            </li>
                            <li className="flex gap-3 text-gray-600 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#E83A30] flex-shrink-0 mt-2.5"></span>
                                <span><strong>Host Packages:</strong> Upon successful payment by a Room Owner to purchase a premium listing package, credits are instantly added to their Kanelijo Dashboard account within 2 to 5 seconds of the transaction clearing our payment gateway.</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Footer Nav */}
                <div className="mt-10 text-center flex flex-wrap justify-center gap-4 text-sm font-semibold text-gray-500">
                    <Link href="/" className="hover:text-[#E83A30] transition-colors flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" /> Back to Home
                    </Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/refund-policy" className="hover:text-[#E83A30] transition-colors">Refund Policy</Link>
                    <span className="text-gray-200">|</span>
                    <Link href="/contact" className="hover:text-[#E83A30] transition-colors">Contact Us</Link>
                </div>
            </div>
        </div>
    )
}
