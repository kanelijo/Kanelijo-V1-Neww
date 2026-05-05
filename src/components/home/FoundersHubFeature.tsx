"use client"

import Link from "next/link"
import { Search, ShieldCheck, CreditCard, ArrowRight, Star, MapPin, IndianRupee } from "lucide-react"

export default function HowItWorksSection() {
    const steps = [
        {
            number: "01",
            icon: Search,
            title: "Search & Explore",
            description: "Browse verified rooms, PGs, hostels near your college. Filter by price, type, and area.",
            color: "from-blue-500 to-indigo-600",
            glow: "rgba(59,130,246,0.3)",
        },
        {
            number: "02",
            icon: ShieldCheck,
            title: "Verify & Connect",
            description: "Every listing is owner-verified. View photos, amenities, maps and contact the owner directly — zero brokerage.",
            color: "from-emerald-500 to-teal-600",
            glow: "rgba(16,185,129,0.3)",
        },
        {
            number: "03",
            icon: CreditCard,
            title: "Book & Pay Deposit",
            description: "Found the one? Pay your security deposit securely via UPI, cards or net banking and lock your room instantly.",
            color: "from-[#E83A30] to-orange-500",
            glow: "rgba(232,58,48,0.3)",
        },
    ]

    return (
        <div className="relative w-full py-16 md:py-28 overflow-hidden bg-[#050505] my-8 md:my-20 rounded-3xl md:rounded-[4rem] shadow-[0_0_100px_rgba(232,58,48,0.1)] border border-white/5">
            
            {/* Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#E83A30]/15 rounded-full blur-[120px] mix-blend-screen opacity-40"></div>
            <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[100px] mix-blend-screen opacity-30"></div>
            
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* Header */}
                <div className="text-center mb-16 md:mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-orange-400 text-xs font-black tracking-[0.2em] uppercase mb-6 backdrop-blur-md">
                        <Star className="w-4 h-4 text-yellow-500" /> How Kanelijo Works
                    </div>
                    <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[0.95] tracking-tighter mb-6">
                        Your Room,<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-[#E83A30] to-red-600">3 Simple Steps.</span>
                    </h2>
                    <p className="text-lg text-gray-400 max-w-xl mx-auto font-medium leading-relaxed">
                        No brokers. No hidden fees. Just verified rooms with direct owner contact and secure online payments.
                    </p>
                </div>

                {/* Steps Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                    {steps.map((step, idx) => (
                        <div 
                            key={idx}
                            className="relative group"
                        >
                            {/* Connecting line (desktop only) */}
                            {idx < steps.length - 1 && (
                                <div className="hidden md:block absolute top-16 -right-4 w-8 h-px bg-gradient-to-r from-white/20 to-transparent z-30"></div>
                            )}
                            
                            <div className="relative bg-white/[0.03] border border-white/[0.08] rounded-3xl p-8 md:p-10 backdrop-blur-sm transition-all duration-500 hover:bg-white/[0.06] hover:border-white/15 hover:-translate-y-2 hover:shadow-[0_30px_60px_rgba(0,0,0,0.5)] h-full">
                                {/* Glow on hover */}
                                <div 
                                    className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                                    style={{ boxShadow: `inset 0 0 60px ${step.glow}` }}
                                ></div>

                                {/* Step number */}
                                <div className="text-6xl font-black text-white/[0.04] absolute top-4 right-6 select-none">
                                    {step.number}
                                </div>

                                {/* Icon */}
                                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-6 shadow-lg relative z-10 group-hover:scale-110 transition-transform duration-300`}>
                                    <step.icon className="w-7 h-7 text-white" />
                                </div>

                                {/* Content */}
                                <h3 className="text-xl font-black text-white mb-3 relative z-10 tracking-tight">
                                    {step.title}
                                </h3>
                                <p className="text-gray-400 font-medium leading-relaxed relative z-10 text-sm">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom CTA */}
                <div className="mt-16 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link 
                        href="/rooms" 
                        className="group/btn relative inline-flex items-center justify-center gap-3 bg-white text-black px-10 py-5 rounded-2xl font-black text-lg hover:scale-105 transition-all duration-300 shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center gap-2 group-hover/btn:text-white transition-colors duration-300">
                            Find Your Room <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                        </span>
                        <div className="absolute inset-0 h-full w-0 bg-gradient-to-r from-[#E83A30] to-orange-500 transition-all duration-300 ease-out group-hover/btn:w-full z-0 opacity-0 group-hover/btn:opacity-100"></div>
                    </Link>
                    <Link 
                        href="/list-room"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white font-bold text-sm transition-colors px-6 py-4"
                    >
                        <MapPin className="w-4 h-4" /> or List Your Room
                    </Link>
                </div>

                {/* Trust strip */}
                <div className="mt-12 flex items-center justify-center gap-8 text-gray-500 font-bold uppercase tracking-widest text-xs">
                    <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500" /> Verified Listings</div>
                    <div className="flex items-center gap-2"><IndianRupee className="w-4 h-4 text-yellow-500" /> Zero Brokerage</div>
                    <div className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-blue-400" /> Secure Payments</div>
                </div>
            </div>
            
            {/* Bottom stripe */}
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-[#E83A30] to-orange-500"></div>
        </div>
    )
}
