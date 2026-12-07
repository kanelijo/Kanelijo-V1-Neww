import { ShieldCheck, MapPin, Lock, Search, HeartHandshake, EyeOff, CheckCircle } from "lucide-react";
import Link from "next/link";

export default function TrustAndSafetyPage() {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 relative overflow-hidden">
            {/* Minimal Grid Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30 select-none pointer-events-none" />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-28">

                {/* Hero Section */}
                <div className="bg-gradient-to-br from-[#E83A30] to-[#F0994E] rounded-3xl p-10 md:p-16 mb-16 shadow-xl shadow-orange-900/10">
                    <div className="inline-block bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-white font-bold text-sm tracking-widest uppercase mb-6 border border-white/30">
                        Trust & Safety
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 tracking-tight max-w-2xl leading-tight">
                        Your safety is our first priority
                    </h1>
                    <p className="text-lg md:text-xl text-white/90 max-w-3xl font-medium leading-relaxed">
                        Kanelijo is built on trust — between students seeking rooms and owners listing them. Here is everything we do to keep this platform safe for everyone.
                    </p>
                </div>

                {/* Section: How we protect you */}
                <div className="mb-16">
                    <h2 className="text-sm font-black text-[#E83A30] uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">How We Protect You</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <ShieldCheck className="w-8 h-8 text-green-600 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Verified owners</h3>
                            <p className="text-gray-500 font-medium">Every room owner goes through a manual verification check before their listing goes live.</p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <MapPin className="w-8 h-8 text-rose-500 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Real locations</h3>
                            <p className="text-gray-500 font-medium">We require strict location tagging during listing. Fake addresses and misleading locations get removed immediately.</p>
                        </div>

                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <Lock className="w-8 h-8 text-orange-500 mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Secure data</h3>
                            <p className="text-gray-500 font-medium">Your personal information is never sold or shared with third parties. Ever. It stays between you and us.</p>
                        </div>

                    </div>
                </div>

                {/* Section: Our promises to you */}
                <div className="mb-16">
                    <h2 className="text-sm font-black text-[#E83A30] uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Our Promises to You</h2>
                    <div className="space-y-4">
                        
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start hover:border-orange-200 transition-colors">
                            <div className="w-3 h-3 bg-[#E83A30] rounded-sm mt-1.5 flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">100% Free Listings</h3>
                                <p className="text-gray-500 font-medium">We empower property owners across India by making room, PG, and property listings 100% free forever with zero brokerage. You deal directly with seekers.</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start hover:border-orange-200 transition-colors">
                            <div className="w-3 h-3 bg-[#E83A30] rounded-sm mt-1.5 flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">No fake listings</h3>
                                <p className="text-gray-500 font-medium">We manually review flagged listings. Any room reported as misleading, unavailable, or fraudulent is removed quickly.</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start hover:border-orange-200 transition-colors">
                            <div className="w-3 h-3 bg-[#E83A30] rounded-sm mt-1.5 flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Your phone number stays private</h3>
                                <p className="text-gray-500 font-medium">Until you choose to contact an owner, your contact details are never visible to them. You initiate every conversation.</p>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-start hover:border-orange-200 transition-colors">
                            <div className="w-3 h-3 bg-[#E83A30] rounded-sm mt-1.5 flex-shrink-0" />
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Student-first design</h3>
                                <p className="text-gray-500 font-medium">Every feature is built with the student in mind — not the advertiser. You are the most important person on this platform.</p>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Section: Community Rules */}
                <div className="mb-16">
                    <h2 className="text-sm font-black text-[#E83A30] uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Community Rules</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">For room seekers</h3>
                            <p className="text-gray-500 font-medium text-sm leading-relaxed">Always visit the room in person before paying any deposit. Never transfer money to an owner before seeing the property. Report suspicious listings immediately.</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">For room owners</h3>
                            <p className="text-gray-500 font-medium text-sm leading-relaxed">List only properties you legally own or manage. Prices shown must match actual rent. Uploading fake photos or wrong locations will result in permanent ban.</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">What gets you banned</h3>
                            <p className="text-gray-500 font-medium text-sm leading-relaxed">Fake listings, harassment of other users, asking for payment before room visits, sharing another user's private contact details without consent.</p>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">How to report</h3>
                            <p className="text-gray-500 font-medium text-sm leading-relaxed">Every listing has a "Report" button. Use it. Our team reviews every report within 24 hours and takes action the same day for serious violations.</p>
                        </div>
                    </div>
                </div>

                {/* Section: Report a problem */}
                <div className="mb-0">
                    <h2 className="text-sm font-black text-[#E83A30] uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Report a Problem</h2>
                    <div className="bg-gray-900 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
                        <div className="text-center md:text-left">
                            <p className="text-white font-medium leading-relaxed">
                                Seen something suspicious? Got scammed? We take every report seriously. Reach us at <a href="mailto:kannelijo@gmail.com" className="text-[#E83A30] font-bold hover:underline">kannelijo@gmail.com</a> or <a href="mailto:onlyteam43@gmail.com" className="text-[#E83A30] font-bold hover:underline">onlyteam43@gmail.com</a>. For urgent issues, WhatsApp us — we respond rapidly.
                            </p>
                        </div>
                        <a 
                            href="https://wa.me/919179960232" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex-shrink-0 bg-white text-gray-900 font-bold px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
                        >
                            WhatsApp Support
                        </a>
                    </div>
                </div>

            </div>
        </div>
    );
}
