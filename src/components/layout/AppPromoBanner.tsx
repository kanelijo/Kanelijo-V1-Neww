"use client";
import React, { useState, useEffect } from 'react';
import { X, Smartphone } from 'lucide-react';

export default function AppPromoBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

    useEffect(() => {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            setDeferredPrompt(e);
        });

        const dismissed = localStorage.getItem('kanelijo_app_banner_dismissed');
        if (!dismissed) {
            setIsVisible(true);
            document.documentElement.classList.add('app-banner-visible');
            
            // Auto hide after 3 seconds per user request
            const timer = setTimeout(() => {
                setIsVisible(false);
                document.documentElement.classList.remove('app-banner-visible');
            }, 3000);
            return () => {
                clearTimeout(timer);
                document.documentElement.classList.remove('app-banner-visible');
            };
        }
    }, []);

    if (!isVisible) return null;

    const handleDismiss = () => {
        setIsVisible(false);
        document.documentElement.classList.remove('app-banner-visible');
        localStorage.setItem('kanelijo_app_banner_dismissed', 'true');
    };

    const handleInstallClick = async (e: React.MouseEvent) => {
        e.preventDefault();
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsVisible(false);
                document.documentElement.classList.remove('app-banner-visible');
            }
            setDeferredPrompt(null);
        } else {
            alert("App Installation is currently processing inside your browser. Navigate to Chrome's menu to 'Install App' manually if the automatic prompt hasn't initialized yet!");
        }
    };

    return (
        <div className="fixed bottom-[60px] md:bottom-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)] flex items-center justify-between">
            <div className="flex items-center space-x-4 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
                <div className="bg-white/20 p-2 rounded-xl hidden sm:block">
                    <Smartphone className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-lg leading-tight">Get the full Kanelijo experience</h3>
                    <p className="text-sm text-white/90">Download our new Premium Mobile App for dynamic alerts and native maps.</p>
                </div>
                <div className="flex items-center space-x-3">
                    <button 
                        onClick={handleInstallClick}
                        className="bg-white text-orange-600 px-4 py-2 rounded-full font-bold text-sm shadow-md hover:bg-gray-100 transition whitespace-nowrap"
                    >
                        Install App
                    </button>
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
