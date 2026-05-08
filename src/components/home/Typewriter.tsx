"use client";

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
        <span className="text-[#E83A30] inline-block min-w-[280px] md:min-w-[450px]">
            {displayedText}
            <span className="animate-blink text-[#E83A30]">|</span>
        </span>
    );
}
