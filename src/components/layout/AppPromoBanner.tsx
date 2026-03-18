"use client";
import React, { useState, useEffect } from 'react';
import { X, Smartphone } from 'lucide-react';

export default function AppPromoBanner() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const dismissed = localStorage.getItem('kanelijo_app_banner_dismissed');
        if (!dismissed) {
            setIsVisible(true);
        }
    }, []);

    if (!isVisible) return null;

    const handleDismiss = () => {
        setIsVisible(false);
        localStorage.setItem('kanelijo_app_banner_dismissed', 'true');
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)] flex items-center justify-between">
            <div className="flex items-center space-x-4 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
                <div className="bg-white/20 p-2 rounded-xl hidden sm:block">
                    <Smartphone className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg leading-tight">Get the full Kanelijo experience</h3>
                    <p className="text-sm text-white/90">Download our new Premium Mobile App for dynamic alerts and native maps.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <a 
                        href="#" 
                        onClick={(e) => { e.preventDefault(); alert("The mobile app is currently running in your Expo simulator! Play Store link coming soon."); }}
                        className="bg-white text-orange-600 px-4 py-2 rounded-full font-bold text-sm shadow-md hover:bg-gray-100 transition whitespace-nowrap"
                    >
                        Download App
                    </a>
                    <button 
                        onClick={handleDismiss} 
                        className="p-2 text-white/80 hover:bg-white/20 rounded-full transition"
                        aria-label="Dismiss banner"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
