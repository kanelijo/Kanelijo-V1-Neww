"use client";

import { useState, useEffect } from "react";

const typingWords = [
    "Properties & Plots",
    "Real Estate",
    "Verified Stays",
    "Personal Financing",
    "Rooms & PGs",
    "Study Libraries",
    "#kanelijocommuniti",
];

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
                }, 100);
            } else {
                timeout = setTimeout(() => setIsDeleting(true), 2000);
            }
        } else {
            if (displayedText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayedText(displayedText.slice(0, -1));
                }, 45);
            } else {
                timeout = setTimeout(() => {
                    setIsDeleting(false);
                    setCurrentWordIndex((prev) => (prev + 1) % typingWords.length);
                }, 200);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayedText, isDeleting, currentWordIndex]);

    return (
        <span className="text-[#E83A30] inline-block min-w-[200px] sm:min-w-[340px] md:min-w-[480px]">
            {displayedText}
            <span className="animate-blink text-[#E83A30] font-sans font-light ml-0.5">|</span>
        </span>
    );
}
