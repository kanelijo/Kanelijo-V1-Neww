import Link from "next/link";
import { Search, Building2, BookOpen, Coffee, Plus, Home } from "lucide-react";
import Image from "next/image";
import { TypewriterAnimation } from "./Typewriter";
import { DetectedCityText, DetailedCityFooter } from "./DetectedCity";

export default function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {
    return (
        <div className="pt-8 pb-16 md:pt-16 md:pb-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                {/* KRP Promotion Badge */}
                <Link
                    href="/referral"
                    className="inline-flex items-center gap-2 bg-[#E83A30]/10 hover:bg-[#E83A30]/15 text-[#E83A30] px-4 py-1.5 rounded-full text-xs font-black tracking-wide mb-6 border border-[#E83A30]/20 transition-all hover:scale-105 active:scale-95"
                >
                    ✨ Earn ₹100+ via Kanelijo Referral Program (KRP) ➜
                </Link>

                {/* Giant Heading — matching Founders Hub styling */}
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 leading-[1.1] tracking-tight mb-5 flex flex-col items-center gap-1">
                    <span>Find the perfect</span>
                    <TypewriterAnimation />
                    <span className="bg-gradient-to-r from-orange-400 to-[#E83A30] bg-clip-text text-transparent">
                        in <DetectedCityText />
                    </span>
                </h1>

                <p className="text-xl text-gray-500 font-normal max-w-2xl mx-auto mb-10 leading-relaxed">
                    kanelijo helps students find <span className="text-[#E83A30] font-semibold">verified rooms</span>, 
                    top <span className="text-gray-700 font-semibold">libraries</span>, and nearby{" "}
                    <span className="text-gray-700 font-semibold">stationary</span> — all in one place.
                </p>

                {/* pdfFiller-style dashed action block */}
                <div className="max-w-2xl mx-auto mb-10 border-2 border-dashed border-gray-300 rounded-xl bg-white p-8 hover:border-[#E83A30] transition-colors duration-300">
                    <Search className="w-10 h-10 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 font-semibold text-lg mb-4">
                        Start exploring rooms near your college
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link
                            href="/rooms"
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 text-white font-bold text-base bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm"
                        >
                            <Search className="w-5 h-5" />
                            Explore Rooms
                        </Link>
                        <Link
                            href={isLoggedIn ? "/list-room" : "/signup"}
                            className="inline-flex items-center justify-center gap-2 px-8 py-3 text-gray-800 font-bold text-base bg-white hover:bg-gray-50 rounded-lg transition-colors shadow-sm border-2 border-gray-200 hover:border-gray-400"
                        >
                            <Plus className="w-5 h-5" />
                            List Your Room
                        </Link>
                    </div>
                    <p className="text-xs text-gray-400 mt-4">
                        Verified properties only · No brokerage · Free to browse
                    </p>
                </div>

                {/* Category chips — pdfFiller style (rounded-md, flat) */}
                <div className="flex flex-wrap justify-center gap-2 text-sm font-medium">
                    <span className="text-gray-400 mr-1 flex items-center">Popular:</span>
                    <Link href="/rooms?q=college" className="flex items-center gap-2 bg-white text-gray-600 px-3 py-1.5 rounded-md border border-gray-200 transition-colors hover:border-[#E83A30] hover:text-[#E83A30]">
                        <Building2 className="w-3.5 h-3.5" />
                        Rooms near Colleges
                    </Link>

                    <Link href="/properties" className="flex items-center gap-2 bg-white text-gray-600 px-3 py-1.5 rounded-md border border-gray-200 transition-colors hover:border-[#E83A30] hover:text-[#E83A30]">
                        <Home className="w-3.5 h-3.5" />
                        Properties
                    </Link>

                    <Link href="/libraries" className="flex items-center gap-2 bg-white text-gray-600 px-3 py-1.5 rounded-md border border-gray-200 transition-colors hover:border-gray-400 hover:text-gray-900">
                        <BookOpen className="w-3.5 h-3.5" />
                        Top Libraries
                    </Link>
                    <Link href="/shops" className="flex items-center gap-2 bg-white text-gray-600 px-3 py-1.5 rounded-md border border-gray-200 transition-colors hover:border-gray-400 hover:text-gray-900">
                        <Coffee className="w-3.5 h-3.5" />
                        Study Cafes
                    </Link>
                </div>

                {/* Hero 3D Isometric Banner — pdfFiller style card */}
                <div className="mt-14 max-w-5xl mx-auto">
                    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-white">
                        <div className="relative w-full h-72 md:h-96">
                            <Image
                                src="/hero-banner.webp"
                                alt="Kanelijo — Premium Student Housing in Sehore"
                                fill
                                className="object-cover object-center"
                                priority
                                sizes="(max-width: 768px) 100vw, 1200px"
                            />
                            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent" />
                        </div>
                        <div className="bg-white px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100">
                            <p className="text-gray-500 text-sm">
                                <span className="text-[#E83A30] font-bold">Kanelijo</span> &mdash; Rooms, Libraries &amp; Stationary for students everywhere
                            </p>
                            <DetailedCityFooter />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
