"use client";

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function WhatsAppButton() {
    const [isHovered, setIsHovered] = useState(false);
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
    }, []);

    // Only show on root path (Kanelijo Web Home) and avoid hydration mismatch
    if (!mounted || pathname !== '/') return null;

    // The wa.me link with Kanelijo's official bot phone number
    const whatsappLink = "https://wa.me/919179960232?text=Hey%20Harry%20%F0%9F%91%8B";

    return (
        <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-32 md:bottom-24 right-6 z-[9999] flex items-center justify-center group whatsapp-btn-container transition-all duration-300"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Tooltip / Label */}
            <div className={`
                absolute right-full mr-3 bg-[var(--bg-glass)] backdrop-blur-xl text-[var(--text-primary)] text-xs font-medium
                px-3.5 py-2 rounded-full shadow-[var(--shadow-bento)] whitespace-nowrap border border-[var(--border-subtle)] flex items-center
                transition-all duration-300 origin-right
                ${isHovered ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-95 translate-x-2 pointer-events-none'}
            `}>
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#30D158] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#30D158]"></span>
                </span>
                Chat on WhatsApp
            </div>

            {/* Main Primary Button */}
            <div className={`
                relative flex items-center justify-center w-12 h-12 bg-gradient-to-tr from-[#30D158] to-[#128C7E]
                rounded-full shadow-lg shadow-[#30D158]/30 transition-transform duration-300
                ${isHovered ? 'scale-105' : 'scale-100 hover:scale-105'}
            `}>
                <div className="absolute inset-0 rounded-full border-2 border-[#30D158] animate-ping opacity-25"></div>
                <i className="fa-brands fa-whatsapp text-white text-2xl relative z-10"></i>
            </div>
        </a>
    );
}
