import Link from "next/link";
import { Search, Building2, BookOpen, Coffee, Plus, Home } from "lucide-react";
import Image from "next/image";
import { TypewriterAnimation } from "./Typewriter";
import { DetectedCityText, DetailedCityFooter } from "./DetectedCity";

export default function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {
    return (
        <div className="pt-10 pb-12 sm:pt-16 sm:pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">

                {/* Eyebrow and Referral Program Pill */}
                <div className="flex items-center justify-center gap-2 mb-4">
                    <Link
                        href="/referral"
                        className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FDECE7] text-[#D95338] text-[11px] font-black uppercase tracking-wider hover:brightness-95 transition-all shadow-2xs"
                    >
                        <span>✨ Earn ₹100+ via Referral Program (KRP)</span>
                        <span>➜</span>
                    </Link>
                </div>

                <p className="text-xs font-black tracking-widest uppercase text-stone-500 mb-4">
                    STUDENT LIVING & ZERO BROKERAGE
                </p>

                {/* Editorial Serif Heading matching SecureBox */}
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif tracking-tight text-[#111111] leading-[1.12] mb-6 font-normal">
                    Find the perfect <br className="hidden sm:inline" />
                    <TypewriterAnimation />
                    <span className="block mt-1 text-[#E05A38]">
                        in <DetectedCityText />
                    </span>
                </h1>

                <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-xl mx-auto mb-10">
                    Kanelijo helps students discover verified rooms, top libraries, and everyday student amenities &mdash; directly from owners with zero brokerage.
                </p>

                {/* Action Card — clean rounded-3xl white surface */}
                <div className="max-w-2xl mx-auto mb-12 p-8 sm:p-10 rounded-[36px] bg-white border border-stone-200/80 shadow-xs">
                    <div className="w-12 h-12 rounded-2xl bg-[#FDECE7] text-[#D95338] flex items-center justify-center mx-auto mb-4">
                        <Search className="w-6 h-6 stroke-[2.2]" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-serif text-[#111111] font-normal mb-2">
                        Start exploring verified places
                    </h2>
                    <p className="text-stone-500 text-xs sm:text-sm mb-6 max-w-md mx-auto">
                        No broker fees, direct owner contacts, and genuine in-person verified rooms.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href="/rooms"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#111111] text-white font-bold text-sm hover:bg-black transition-transform active:scale-95 shadow-md"
                        >
                            <Search className="w-4 h-4 stroke-[2.5]" />
                            <span>Explore Rooms</span>
                        </Link>
                        <Link
                            href={isLoggedIn ? "/list-room" : "/signup"}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white hover:bg-stone-50 border border-stone-200 text-stone-900 font-bold text-sm shadow-xs transition-transform active:scale-95"
                        >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                            <span>List Your Room</span>
                        </Link>
                    </div>
                    <p className="text-[11px] text-stone-400 mt-4 font-medium">
                        Verified properties only · No brokerage · 100% Free to browse
                    </p>
                </div>

                {/* 4 Stat Cards matching SecureBox design */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-3xl mx-auto mb-12">
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">0%</div>
                        <div className="text-xs font-medium text-stone-500">brokerage fee</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">200+</div>
                        <div className="text-xs font-medium text-stone-500">verified rooms</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">100%</div>
                        <div className="text-xs font-medium text-stone-500">direct owners</div>
                    </div>
                    <div className="p-5 rounded-3xl bg-white border border-stone-200/80 shadow-xs text-center">
                        <div className="text-3xl font-serif text-[#111111] mb-1">4.9★</div>
                        <div className="text-xs font-medium text-stone-500">student rating</div>
                    </div>
                </div>

                {/* Popular Pill Badges */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold mb-14">
                    <span className="text-stone-400 uppercase tracking-wider text-[11px] mr-1">Popular:</span>
                    <Link
                        href="/rooms?q=college"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <Building2 className="w-3.5 h-3.5 text-[#E05A38]" />
                        <span>Near Colleges</span>
                    </Link>
                    <Link
                        href="/properties"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <Home className="w-3.5 h-3.5 text-[#E05A38]" />
                        <span>Properties</span>
                    </Link>
                    <Link
                        href="/education"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <BookOpen className="w-3.5 h-3.5 text-[#E05A38]" />
                        <span>Libraries</span>
                    </Link>
                    <Link
                        href="/shops"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 text-stone-700 hover:text-black hover:border-stone-400 transition-all shadow-2xs"
                    >
                        <Coffee className="w-3.5 h-3.5 text-[#E05A38]" />
                        <span>Study Cafes</span>
                    </Link>
                    <Link
                        href="/securebox"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141518] text-white hover:bg-black transition-all shadow-2xs"
                    >
                        <span>🛡️</span>
                        <span>SecureBox App</span>
                    </Link>
                </div>

                {/* Hero Banner Card */}
                <div className="rounded-[36px] overflow-hidden border border-stone-200/80 shadow-xs bg-white text-left">
                    <div className="relative w-full h-64 sm:h-80 md:h-96">
                        <Image
                            src="/hero-banner.webp"
                            alt="Kanelijo — Verified Student Housing"
                            fill
                            className="object-cover object-center"
                            priority
                            sizes="(max-width: 768px) 100vw, 1200px"
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white via-white/50 to-transparent" />
                    </div>
                    <div className="bg-white px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-stone-100">
                        <p className="text-stone-500 text-xs sm:text-sm font-medium">
                            <span className="text-[#E05A38] font-bold">Kanelijo</span> &mdash; Real homes, student libraries &amp; amenities across India
                        </p>
                        <DetailedCityFooter />
                    </div>
                </div>

            </div>
        </div>
    );
}
