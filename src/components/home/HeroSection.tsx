"use client";

import Link from "next/link";
import { Search, Building2, BookOpen, Coffee, Plus, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import Image from "next/image";

const typingWords = ["Rooms", "Libraries", "Coachings", "Schools", "Family Rooms"];

export function TypewriterAnimation() {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = typingWords[currentWordIndex];
        let timeout: NodeJS.Timeout;

        if (!isDeleting) {
            if (displayedText.length < currentWord.length) {
                timeout = setTimeout(() => {
                    setDisplayedText(currentWord.slice(0, displayedText.length + 1));
                }, 120);
            } else {
                timeout = setTimeout(() => setIsDeleting(true), 2000);
            }
        } else {
            if (displayedText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayedText(displayedText.slice(0, -1));
                }, 60);
            } else {
                setIsDeleting(false);
                setCurrentWordIndex((prev) => (prev + 1) % typingWords.length);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayedText, isDeleting, currentWordIndex]);

    return (
        <span className="text-[#E83A30] inline-block min-w-[120px] md:min-w-[200px]">
            {displayedText}
            <span className="animate-blink text-[#E83A30]">|</span>
        </span>
    );
}



// Detects user's city via geolocation + OpenStreetMap reverse geocoding
function CityBadge() {
    const [city, setCity] = useState('Sehore')

    useEffect(() => {
        if (!navigator.geolocation) return
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                try {
                    const { latitude, longitude } = pos.coords
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
                        { headers: { 'Accept-Language': 'en' } }
                    )
                    const data = await res.json()
                    const detected =
                        data?.address?.city ||
                        data?.address?.town ||
                        data?.address?.village ||
                        data?.address?.county ||
                        'your area'
                    setCity(detected)
                } catch { /* silent fail — keep default */ }
            },
            () => { /* permission denied — keep default */ },
            { timeout: 5000 }
        )
    }, [])

    return (
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block animate-pulse"></span>
            <MapPin className="w-3 h-3" />
            Kanelijo is live in {city}
        </div>
    )
}

export default function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {
    return (
        <div className="pt-12 pb-16 md:pt-20 md:pb-24">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                {/* Giant Heading — matching Founders Hub styling */}
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-gray-900 leading-[1.1] tracking-tight mb-5 flex flex-col items-center gap-1">
                    <span>Find the perfect</span>
                    <TypewriterAnimation />
                    <span className="bg-gradient-to-r from-orange-400 to-[#E83A30] bg-clip-text text-transparent">in Sehore.</span>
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
                            href={isLoggedIn ? "/rooms" : "/signup"}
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
                                <span className="text-[#E83A30] font-bold">Kanelijo</span> — Rooms, Libraries &amp; Stationary for students everywhere
                            </p>
                            <CityBadge />
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
