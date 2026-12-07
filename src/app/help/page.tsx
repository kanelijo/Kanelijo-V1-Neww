'use client'

import { useState } from 'react'
import {
    BookOpen,
    Shield,
    ChevronDown,
    ChevronUp,
    FileQuestion,
    ArrowRight,
    FileText,
    Plus,
    Minus,
    HeartHandshake,
    Coffee,
    CheckCircle2,
    Loader2,
    IndianRupee,
    Sparkles,
    Heart
} from 'lucide-react'
import Link from 'next/link'

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function HelpPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0)
    const [donateAmount, setDonateAmount] = useState(49)
    const [customAmount, setCustomAmount] = useState('')
    const [isDonating, setIsDonating] = useState(false)
    const [donateSuccess, setDonateSuccess] = useState(false)

    const PRESET_AMOUNTS = [29, 49, 99, 199]

    const faqs = [
        {
            q: "How do I list my property?",
            a: "Simply click on 'List Room' in the top navigation bar. You'll need to create an account first, then you can fill out our 4-step form with your property details, pricing, and amenities."
        },
        {
            q: "Is Kanelijo free to use?",
            a: "Yes! Kanelijo is 100% free for students and seekers to browse and contact owners, and 100% free for property owners to list rooms, PGs, flats, and properties with zero brokerage."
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

    const handleDonate = async () => {
        const finalAmount = customAmount ? parseInt(customAmount) : donateAmount
        if (!finalAmount || finalAmount < 1) return

        setIsDonating(true)

        try {
            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: finalAmount, paymentFor: 'donation' }),
            })

            if (!orderRes.ok) throw new Error('Failed to create order')

            const { orderId, keyId } = await orderRes.json()

            const options = {
                key: keyId,
                amount: finalAmount * 100,
                currency: 'INR',
                name: 'Kanelijo',
                description: `Support Kanelijo — ₹${finalAmount}`,
                order_id: orderId,
                handler: function () {
                    setDonateSuccess(true)
                    setIsDonating(false)
                },
                modal: {
                    ondismiss: function () {
                        setIsDonating(false)
                    }
                },
                theme: {
                    color: '#E83A30',
                },
            }

            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', function () {
                setIsDonating(false)
            })
            rzp.open()
        } catch (err) {
            setIsDonating(false)
            alert('Something went wrong. Please try again.')
        }
    }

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

                {/* ====== SECTION 1: Support Kanelijo (TOP) ====== */}
                <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-black rounded-[2rem] shadow-2xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-10 mb-12 relative overflow-hidden">
                    {/* Ambient glow */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#E83A30] rounded-full blur-[120px] opacity-10 -mr-48 -mt-48"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500 rounded-full blur-[100px] opacity-10 -ml-32 -mb-32"></div>

                    <div className="flex-1 text-center md:text-left relative z-10">
                        <div className="inline-flex items-center gap-2 bg-white/10 text-orange-400 px-4 py-2 rounded-full font-bold text-sm mb-6 border border-white/10 backdrop-blur-sm">
                            <HeartHandshake className="w-4 h-4" />
                            Support Our Mission
                        </div>
                        <h2 className="text-3xl md:text-4xl font-black text-white mb-4 tracking-tight">
                            Help Us Keep Kanelijo Free.
                        </h2>
                        <p className="text-gray-400 leading-relaxed mb-8">
                            Kanelijo is built by a small team dedicated to making student housing easy and transparent. If our platform helped you, consider supporting us to keep the servers running!
                        </p>

                        {donateSuccess ? (
                            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 text-center">
                                <CheckCircle2 className="w-10 h-10 text-green-400 mx-auto mb-3" />
                                <h3 className="text-xl font-black text-white mb-1">Thank You! 🎉</h3>
                                <p className="text-gray-400 text-sm font-medium">Your support means the world to us.</p>
                            </div>
                        ) : (
                            <>
                                {/* Amount Selector */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {PRESET_AMOUNTS.map(amt => (
                                        <button
                                            key={amt}
                                            onClick={() => { setDonateAmount(amt); setCustomAmount('') }}
                                            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                                donateAmount === amt && !customAmount
                                                    ? 'bg-white text-gray-900 shadow-lg'
                                                    : 'bg-white/10 text-white border border-white/10 hover:bg-white/20'
                                            }`}
                                        >
                                            ₹{amt}
                                        </button>
                                    ))}
                                    <input
                                        type="number"
                                        placeholder="Custom ₹"
                                        value={customAmount}
                                        onChange={(e) => setCustomAmount(e.target.value)}
                                        className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/10 text-white font-bold text-sm w-28 focus:outline-none focus:ring-2 focus:ring-orange-500/50 placeholder:text-gray-500"
                                        min={1}
                                    />
                                </div>

                                <button
                                    onClick={handleDonate}
                                    disabled={isDonating}
                                    className="bg-gradient-to-r from-[#E83A30] to-orange-500 hover:opacity-90 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-[#E83A30]/20 flex items-center justify-center gap-3 w-full md:w-auto mx-auto md:mx-0 active:scale-95 disabled:opacity-60"
                                >
                                    {isDonating ? (
                                        <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                                    ) : (
                                        <><Coffee className="w-5 h-5" /> Donate ₹{customAmount || donateAmount}</>
                                    )}
                                </button>
                            </>
                        )}
                    </div>

                    {/* Right side — Stats instead of QR */}
                    <div className="flex-shrink-0 relative z-10 grid grid-cols-2 gap-4 w-full md:w-auto">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center backdrop-blur-sm">
                            <Sparkles className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                            <p className="text-2xl font-black text-white">Free</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">For Students</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center backdrop-blur-sm">
                            <Shield className="w-6 h-6 text-green-400 mx-auto mb-2" />
                            <p className="text-2xl font-black text-white">100%</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">Secure</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center backdrop-blur-sm">
                            <Heart className="w-6 h-6 text-rose-400 mx-auto mb-2" />
                            <p className="text-2xl font-black text-white">No Ads</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">Zero Spam</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center backdrop-blur-sm">
                            <IndianRupee className="w-6 h-6 text-orange-400 mx-auto mb-2" />
                            <p className="text-2xl font-black text-white">₹0</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">Brokerage</p>
                        </div>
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
                            Master the art of finding PGs near you. Learn how to spot scams, negotiate rent, and find the best locations.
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
