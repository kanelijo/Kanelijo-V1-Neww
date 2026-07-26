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
                absolute right-full mr-4 bg-white/90 backdrop-blur-sm text-gray-800 text-sm font-medium
                px-4 py-2 rounded-full shadow-lg whitespace-nowrap border border-gray-100 flex items-center
                transition-all duration-300 origin-right
                ${isHovered ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-95 translate-x-2 pointer-events-none'}
            `}>
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Chat on WhatsApp
            </div>

            {/* Main Primary Button */}
            <div className={`
                relative flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-[#25D366] to-[#128C7E]
                rounded-full shadow-xl shadow-green-500/30 transition-transform duration-300
                ${isHovered ? 'scale-110' : 'scale-100 hover:scale-110'}
            `}>
                 {/* Internal Pulse Rings to grab attention */}
                <div className="absolute inset-0 rounded-full border-2 border-green-400 animate-ping opacity-30"></div>
                
                {/* SVG WhatsApp Icon */}
                <svg
                    viewBox="0 0 24 24"
                    fill="white"
                    className="w-8 h-8 relative z-10"
                >
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.418-.101.824zm-3.423-14.416c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm.082 21.166c-1.554 0-3.078-.396-4.428-1.144l-4.912 1.289 1.312-4.789c-.822-1.385-1.256-2.978-1.256-4.604 0-5.029 4.093-9.122 9.125-9.122 5.033 0 9.132 4.096 9.132 9.128 0 5.032-4.099 9.122-9.132 9.122z"/>
                </svg>
            </div>
        </a>
    );
}
