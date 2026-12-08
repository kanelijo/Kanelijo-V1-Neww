"use client";

import { useState, useEffect } from "react";

const typingWords = [
    "Rooms",
    "PG Rooms",
    "Flats",
    "Properties",
    "Plots",
    "Student Accessories",
    "Libraries",
];

export function TypewriterAnimation() {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState("Rooms");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const currentWord = typingWords[currentWordIndex];
        let timeout: NodeJS.Timeout;

        if (!isDeleting) {
            if (displayedText.length < currentWord.length) {
                timeout = setTimeout(() => {
                    setDisplayedText(currentWord.slice(0, displayedText.length + 1));
                }, 95);
            } else {
                timeout = setTimeout(() => setIsDeleting(true), 2000);
            }
        } else {
            if (displayedText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayedText(displayedText.slice(0, -1));
                }, 42);
            } else {
                timeout = setTimeout(() => {
                    setIsDeleting(false);
                    setCurrentWordIndex((prev) => (prev + 1) % typingWords.length);
                }, 180);
            }
        }

        return () => clearTimeout(timeout);
    }, [displayedText, isDeleting, currentWordIndex]);

    return (
        <span className="mango-text-gradient inline-block min-w-[200px] sm:min-w-[340px] md:min-w-[460px] pb-1">
            {displayedText}
            <span className="animate-blink text-[#FF6B4A] font-light ml-0.5">|</span>
        </span>
    );
}
