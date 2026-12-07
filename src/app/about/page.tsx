"use client";

import Link from "next/link";
import { Building2, BedDouble, Wallet, Users, ShieldCheck, ArrowRight } from "lucide-react";

export default function AboutPage() {
    const pillars = [
        {
            icon: BedDouble,
            tag: "Initial Stage",
            title: "Verified Stay & Room Finding",
            desc: "Kanelijo started at the ground level with zero-brokerage room finding services — helping students and relocating seekers connect directly with verified room, PG, and flat owners.",
        },
        {
            icon: Building2,
            tag: "Expanded Wide",
            title: "Real Estate & Properties",
            desc: "Today we are open wide across Real Estate — enabling buyers, sellers, and tenants to discover residential homes, residential & highway plots, and commercial halls directly.",
        },
        {
            icon: Wallet,
            tag: "Financial Empowerment",
            title: "Personal Financing",
            desc: "We are expanding into Personal Financing solutions designed for everyday real-life goals — supporting students, renters, families, and property seekers.",
        },
        {
            icon: Users,
            tag: "#kanelijocommuniti",
            title: "Students & #kanelijocommuniti",
            desc: "At our heart, Kanelijo is oriented around students and student communities across India — united under #kanelijocommuniti with study libraries, coachings, gigs, and referral rewards.",
        },
    ];

    return (
        <div className="bg-[#FAF9F6] text-[#1A1A1A] min-h-screen pb-24 pt-12 sm:pt-16 selection:bg-[#E86043] selection:text-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Editorial Header */}
                <div className="text-center max-w-3xl mx-auto mb-14">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-xs font-black uppercase tracking-wider mb-4">
                        #kanelijocommuniti · About Kanelijo
                    </span>
                    <h1 className="text-4xl md:text-6xl font-serif font-normal text-[#111111] tracking-tight leading-[1.12] mb-5">
                        Beyond room finding &mdash; built for <span className="text-[#E05A38]">Real Estate, Stay &amp; Personal Financing</span>.
                    </h1>
                    <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
                        Kanelijo began with room finding services at its initial stage. Today, we have opened wide into Real Estate, Personal Financing, Verified Stay, Students, and our growing student network — <strong className="text-[#D95338]">#kanelijocommuniti</strong>.
                    </p>
                </div>

                {/* Vision Banner */}
                <div className="w-full h-72 md:h-96 rounded-[36px] mb-16 overflow-hidden relative border border-stone-200/80 shadow-xs">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop)` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                    <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 text-white">
                        <p className="text-xs font-black uppercase tracking-widest text-orange-300 mb-2">OUR VISION</p>
                        <p className="text-xl sm:text-3xl font-serif max-w-2xl leading-snug">
                            Properties, Stay, Personal Financing, and Student Communities — connected directly with zero middlemen.
                        </p>
                    </div>
                </div>

                {/* 4 Pillars Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {pillars.map((p) => {
                        const Icon = p.icon;
                        return (
                            <div key={p.title} className="bg-white p-7 rounded-3xl shadow-xs border border-stone-200/80 flex flex-col">
                                <div className="flex items-center justify-between mb-5">
                                    <div className="w-11 h-11 bg-[#FDECE7] text-[#D95338] rounded-2xl flex items-center justify-center">
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-stone-100 text-stone-600">
                                        {p.tag}
                                    </span>
                                </div>
                                <h2 className="text-lg font-bold text-[#111111] mb-2">{p.title}</h2>
                                <p className="text-stone-600 text-sm leading-relaxed">{p.desc}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Trust Bar */}
                <div className="bg-white border border-stone-200/80 rounded-3xl p-6 sm:p-8 mb-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-[#111111]">Zero Brokerage · 100% Free Listings</h3>
                            <p className="text-stone-600 text-sm mt-1">
                                Whether you are listing a property, offering student accommodation, or exploring #kanelijocommuniti, Kanelijo keeps direct owner discovery 100% free.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/trust-and-safety"
                        className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold text-xs transition-colors"
                    >
                        <span>Trust &amp; Verification</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {/* Call to Action */}
                <div className="bg-[#141518] rounded-[40px] p-10 md:p-16 text-center text-white shadow-xl border border-white/10">
                    <p className="text-xs font-black uppercase tracking-widest text-[#E86043] mb-3">#KANELIJOCOMMUNITI</p>
                    <h2 className="text-3xl sm:text-4xl font-serif font-normal mb-4">Explore what Kanelijo offers today</h2>
                    <p className="text-stone-300 max-w-2xl mx-auto mb-8 text-sm sm:text-base">
                        Discover verified Properties, Stays, Study Libraries, Personal Financing support, or join #kanelijocommuniti across India.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3">
                        <Link href="/properties" className="px-7 py-3.5 bg-[#E05A38] text-white font-bold text-sm rounded-full hover:bg-[#d04a28] transition-colors">
                            Explore Properties
                        </Link>
                        <Link href="/rooms" className="px-7 py-3.5 bg-white text-stone-900 font-bold text-sm rounded-full hover:bg-stone-100 transition-colors">
                            Explore Stay &amp; Rooms
                        </Link>
                        <Link href="/referral" className="px-7 py-3.5 bg-white/10 text-white font-bold text-sm rounded-full hover:bg-white/15 border border-white/20 transition-colors">
                            Join #kanelijocommuniti
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
}
