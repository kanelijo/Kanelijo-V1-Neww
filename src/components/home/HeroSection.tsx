"use client";

import Link from "next/link";
import { Search, Building2, BookOpen, Coffee } from "lucide-react";
import { useState, useEffect } from "react";

const typingWords = ["Room", "Library", "Coaching", "School", "Family Rooms"];

export default function HeroSection() {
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
        <div className="relative pt-16 pb-10 lg:pt-20 lg:pb-14 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight text-gray-900 mb-2 leading-tight">
                        <span className="font-lobster text-gray-800">Find the perfect</span> <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E83A30] to-[#F0994E] inline-block min-w-[120px] md:min-w-[200px]">
                            {displayedText}
                            <span className="animate-blink text-[#E83A30]">|</span>
                        </span>
                    </h1>
                    
                    {/* Tagline */}
                    <p className="text-[#002147] font-black text-lg md:text-xl tracking-widest mb-8 uppercase opacity-90">
                        Kanelijo Kane Kane Lijo...
                    </p>

                    <p className="mt-4 text-lg md:text-xl text-gray-600 leading-relaxed mb-8 max-w-2xl mx-auto font-medium">
                        Kanelijo helps students and professionals find the best rooms with all nearby amenities like libraries, coaching centers, and shops right at your fingertips.
                    </p>

                    {/* Call to Action Button */}
                    <div className="flex justify-center mb-8">
                        <Link 
                            href="/signup"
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
