"use client";

import Link from "next/link";
import { Search, Building2, BookOpen, Coffee } from "lucide-react";
import { useState, useEffect } from "react";

const typingWords = ["Rooms", "Libraries", "Coachings", "Schools", "Family Rooms"];

export function TypewriterAnimation() {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = typingWords[currentWordIndex];
        let timeout: NodeJS.Timeout;

        if (!isDeleting) {
            // Typing forward
            if (displayedText.length < currentWord.length) {
                timeout = setTimeout(() => {
                    setDisplayedText(currentWord.slice(0, displayedText.length + 1));
                }, 120);
            } else {
                // Finished typing, wait then start deleting
                timeout = setTimeout(() => setIsDeleting(true), 2000);
            }
        } else {
            // Deleting
            if (displayedText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayedText(displayedText.slice(0, -1));
                }, 60);
            } else {
                // Finished deleting, move to next word
                setIsDeleting(false);
                setCurrentWordIndex((prev) => (prev + 1) % typingWords.length);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayedText, isDeleting, currentWordIndex]);

    return (
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E] inline-block min-w-[120px] md:min-w-[200px]">
            {displayedText}
            <span className="animate-blink text-[#E83A30]">|</span>
        </span>
    );
}


export default function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {

    return (
        <div className="relative pt-0 pb-10 md:pt-8 lg:pt-10 lg:pb-14 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-gray-900 leading-[1.1] mb-2 flex flex-col items-center">
                        <span className="font-serif italic font-medium text-3xl md:text-4xl lg:text-5xl text-gray-600 tracking-tight block mb-2 align-bottom">Find the perfect</span>
                        <div className="h-[48px] md:h-[60px] lg:h-[88px] flex items-center justify-center w-full">
                            <TypewriterAnimation />
                        </div>
                    </h1>
                    <p className="text-slate-600 font-medium text-lg md:text-2xl tracking-wide mb-8 opacity-90">
                        Kanelijo Kane Kane Lijo...
                    </p>
                    
                    <p className="text-gray-600 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
                        We know the struggle of finding a good place. We built Kanelijo to help you find a room that actually feels like home, surrounded by the best libraries and coachings in Sehore.
                    </p>

                    {/* Call to Action Button */}
                    <div className="flex justify-center mb-8">
                        <Link 
                            href={isLoggedIn ? "/rooms" : "/signup"}
                            className="bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 text-white text-lg px-10 py-4 rounded-full font-bold transition-all shadow-xl shadow-[#E83A30]/30 flex items-center justify-center gap-3 hover:scale-105 active:scale-95"
                        >
                            <Search className="w-6 h-6" />
                            Explore
                        </Link>
                    </div>

                    {/* Quick Category Chips */}
                    <div className="flex flex-wrap justify-center gap-3 text-sm font-medium">
                        <span className="text-gray-500 mr-1 flex items-center">Popular:</span>
                        <Link href="/rooms?q=college" className="flex items-center gap-2 bg-white/70 backdrop-blur-sm hover:bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200/60 transition-colors shadow-sm hover:border-[#E83A30]/30 hover:text-[#E83A30]">
                            <Building2 className="w-4 h-4 text-[#E83A30]" />
                            Rooms near Colleges
                        </Link>
                        <Link href="/coming-soon" className="flex items-center gap-2 bg-white/70 backdrop-blur-sm hover:bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200/60 transition-colors shadow-sm hover:border-[#F0994E]/30 hover:text-[#F0994E]">
                            <BookOpen className="w-4 h-4 text-[#F0994E]" />
                            Top Libraries
                        </Link>
                        <Link href="/coming-soon" className="flex items-center gap-2 bg-white/70 backdrop-blur-sm hover:bg-white text-gray-700 px-4 py-2 rounded-full border border-gray-200/60 transition-colors shadow-sm hover:border-[#E83A30]/30 hover:text-[#E83A30]">
                            <Coffee className="w-4 h-4 text-[#E83A30]" />
                            Study Cafes
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}
