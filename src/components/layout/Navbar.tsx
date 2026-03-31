"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, User, Menu, X, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

// Lazy-load the bell so it only renders client-side when user is logged in
const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false })

export default function Navbar() {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { user, loading } = useAuth();

    // Check scroll depth to apply dynamic floating elevation
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Hide global navigation on strictly immersive pages (like auth flows)
    if (pathname === '/login' || pathname === '/signup' || pathname === '/complete-profile') {
        return null;
    }

    return (
        <nav 
            className={`fixed w-[95%] sm:w-[92%] xl:w-full max-w-6xl mx-auto left-0 right-0 z-50 transition-all duration-300 rounded-full border ${
                scrolled 
                ? "top-4 bg-white/70 backdrop-blur-2xl border-gray-200/50 shadow-xl shadow-gray-200/30" 
                : "top-4 bg-white/90 backdrop-blur-lg border-gray-100 shadow-lg shadow-gray-100/20"
            }`}
        >
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform">
                                <Image 
                                    src="/logo.jpeg" 
                                    alt="Kanelijo Logo" 
                                    fill 
                                    className="object-cover"
                                    sizes="40px"
                                    priority
                                />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-gray-900 group-hover:text-[#E83A30] transition-colors hidden sm:block">Kanelijo</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links (Floating centered) */}
                    <div className="hidden md:flex items-center space-x-2 absolute left-1/2 -translate-x-1/2 bg-gray-50/50 p-1 rounded-full border border-gray-100">
                        <Link href="/rooms" className="px-5 py-2 rounded-full text-sm text-gray-600 font-bold hover:text-gray-900 hover:bg-white hover:shadow-sm transition-all">
                            Find Rooms
                        </Link>
                        <Link href="/libraries" className="px-5 py-2 rounded-full text-sm text-gray-600 font-bold hover:text-gray-900 hover:bg-white hover:shadow-sm transition-all">
                            Libraries
                        </Link>
                        <Link href="/shops" className="px-5 py-2 rounded-full text-sm text-gray-600 font-bold hover:text-gray-900 hover:bg-white hover:shadow-sm transition-all">
                            Essentials
                        </Link>
                    </div>

                    {/* Right Side Actions */}
                    <div className="hidden md:flex items-center space-x-3">
                        {!loading && user ? (
                            <div className="flex items-center gap-3 bg-gray-50/80 p-1.5 rounded-full border border-gray-100">
                                {/* Notification Bell - only for logged in users */}
                                <NotificationBell userId={user.id} />
                                <Link
                                    href="/dashboard"
                                    className="flex items-center justify-center w-9 h-9 bg-white text-gray-700 rounded-full hover:text-[#E83A30] hover:shadow-md transition-all border border-gray-200"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="flex items-center gap-2 px-5 py-2 text-gray-700 font-bold hover:text-[#E83A30] rounded-full hover:bg-gray-50 transition-colors"
                            >
                                <User className="w-5 h-5" />
                                Sign In
                            </Link>
                        )}
                        
                        <Link
                            href={!user ? '/login' : user.role === 'owner' ? '/list-room' : '/become-a-host'}
                            className={`px-6 py-2.5 text-white font-bold rounded-full transition-all shadow-md active:scale-95 text-sm ${
                                user?.role === 'owner' 
                                ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90 shadow-[#E83A30]/20' 
                                : 'bg-gray-900 hover:bg-gray-800 border border-gray-700'
                            }`}
                        >
                            List Room
                        </Link>
                    </div>

                    {/* Mobile Right Side: Bell + Hamburger */}
                    <div className="flex items-center gap-2 md:hidden">
                        {!loading && user && <NotificationBell userId={user.id} />}
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-700 bg-gray-50 border border-gray-200 hover:bg-gray-100 p-2 rounded-full focus:outline-none transition-colors"
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* Mobile Navigation Menu Popout */}
            {isMobileMenuOpen && (
                <div className="md:hidden absolute w-[98%] max-w-sm left-1/2 -translate-x-1/2 top-20 bg-white/95 backdrop-blur-xl border border-gray-200 shadow-2xl rounded-3xl overflow-hidden p-2 z-50 animate-in fade-in slide-in-from-top-4">
                    <div className="px-2 pt-2 pb-4 space-y-1">
                        <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-2xl text-md font-bold text-gray-800 hover:bg-gray-50 transition-colors">Home</Link>
                        <Link href="/rooms" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-2xl text-md font-bold text-gray-800 hover:bg-gray-50 transition-colors">Find Rooms</Link>
                        <Link href="/libraries" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-2xl text-md font-bold text-gray-800 hover:bg-gray-50 transition-colors">Libraries</Link>
                        
                        <div className="border-t border-gray-100 my-2 pt-2 px-2 space-y-2">
                            {!loading && user ? (
                                <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-center gap-2 w-full text-center px-4 py-3 bg-gray-100 text-gray-900 font-bold rounded-2xl hover:bg-gray-200 transition-colors">
                                    <LayoutDashboard className="w-4 h-4" /> Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 border border-gray-200 text-gray-900 font-bold rounded-2xl hover:bg-gray-50 transition-colors">Sign In</Link>
                                    <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-2xl hover:opacity-90 transition-opacity">Sign Up</Link>
                                </>
                            )}
                            
                            <Link 
                                href={!user ? '/login' : user.role === 'owner' ? '/list-room' : '/become-a-host'} 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className={`block w-full text-center px-4 py-3 text-white font-bold rounded-2xl transition-colors ${
                                    user?.role === 'owner' ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E]' : 'bg-gray-900 hover:bg-gray-800'
                                }`}
                            >
                                List Room
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
