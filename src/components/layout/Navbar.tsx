"use client";

import Link from "next/link";
import Image from "next/image";
import { Search, User, Menu, X, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import dynamic from "next/dynamic";

// Lazy-load the bell so it only renders client-side when user is logged in
const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false })

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, loading } = useAuth();

    // Hide global navigation on strictly immersive pages (like auth flows)
    if (pathname === '/login' || pathname === '/signup' || pathname === '/complete-profile') {
        return null;
    }

    // Provide a Minimal App-Bar for all internal pages (Rooms, Dashboard, etc.)
    if (pathname !== '/') {
        return (
            <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        
                        {/* Left: Clean Back Button */}
                        <button 
                            onClick={() => router.back()} 
                            className="p-2 -ml-2 text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1 font-bold active:scale-95"
                        >
                            <span className="text-2xl leading-none">&larr;</span> 
                        </button>

                        {/* Center: Absolute Logo */}
                        <Link href="/" className="flex items-center gap-2 absolute left-1/2 -translate-x-1/2 hover:scale-105 transition-transform">
                            <div className="relative w-8 h-8 rounded-lg overflow-hidden shadow-sm">
                                <Image 
                                    src="/logo.png" 
                                    alt="Kanelijo" 
                                    fill 
                                    className="object-contain"
                                    sizes="32px"
                                />
                            </div>
                            <span className="text-xl font-black tracking-tight text-gray-900 hidden sm:block">Kanelijo</span>
                        </Link>

                        {/* Right: Quick Actions */}
                        <div className="flex items-center gap-3">
                            {!loading && user && <NotificationBell userId={user.id} />}
                            {!loading && user ? (
                                <Link 
                                    href="/dashboard" 
                                    className="p-2 text-gray-600 hover:text-[#E83A30] hover:bg-orange-50 transition-colors bg-gray-50 rounded-xl border border-gray-200 active:scale-95 flex items-center gap-2"
                                >
                                    <LayoutDashboard className="w-5 h-5" />
                                </Link>
                            ) : (
                                <Link href="/login" className="text-sm font-bold text-gray-700 hover:text-[#E83A30] border border-gray-200 px-4 py-1.5 rounded-full">
                                    Log In
                                </Link>
                            )}
                        </div>

                    </div>
                </div>
                {/* Brand color strip */}
                <div className="h-[2px] bg-gradient-to-r from-[#E83A30] to-[#F0994E]"></div>
            </nav>
        );
    }

    // Default Full-Featured Navbar for the Home Page (/)
    return (
        <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="relative w-10 h-10 rounded-xl overflow-hidden">
                                <Image 
                                    src="/logo.png" 
                                    alt="Kanelijo Logo" 
                                    fill 
                                    className="object-contain"
                                    sizes="40px"
                                    priority
                                />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-gray-900">Kanelijo</span>
                        </Link>
                    </div>

                    {/* Desktop Navigation Links */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link href="/rooms" className="text-gray-600 hover:text-[#E83A30] font-medium transition-colors">
                            Find Rooms
                        </Link>
                        <Link href="/libraries" className="text-gray-600 hover:text-[#E83A30] font-medium transition-colors">
                            Libraries
                        </Link>
                        <Link href="/shops" className="text-gray-600 hover:text-[#E83A30] font-medium transition-colors">
                            Nearby Shops
                        </Link>
                    </div>

                    {/* Right Side Actions */}
                    <div className="hidden md:flex items-center space-x-3">
                        <button className="p-2 text-gray-400 hover:text-[#E83A30] transition-colors">
                            <Search className="w-5 h-5" />
                        </button>
                        <div className="h-6 w-px bg-gray-200"></div>
                        
                        {!loading && user ? (
                            <>
                                {/* Notification Bell - only for logged in users */}
                                <NotificationBell userId={user.id} />
                                <Link
                                    href="/dashboard"
                                    className="flex items-center gap-2 text-gray-700 font-bold hover:text-[#E83A30] transition-colors"
                                >
                                    <LayoutDashboard className="w-5 h-5" />
                                    Dashboard
                                </Link>
                            </>
                        ) : (
                            <Link
                                href="/login"
                                className="flex items-center gap-2 text-gray-700 font-medium hover:text-[#E83A30] transition-colors"
                            >
                                <User className="w-5 h-5" />
                                Sign In
                            </Link>
                        )}
                        
                        <Link
                            href={!user ? '/login' : user.role === 'owner' ? '/list-room' : '/become-a-host'}
                            className={`px-5 py-2.5 text-white font-bold rounded-full transition-all shadow-sm active:scale-95 truncate ${
                                user?.role === 'owner' 
                                ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90' 
                                : 'bg-gray-900 hover:bg-gray-800 border border-gray-700'
                            }`}
                        >
                            List Room
                        </Link>
                    </div>

                    {/* Mobile Right Side: Bell + Hamburger */}
                    <div className="flex items-center gap-1 md:hidden">
                        {!loading && user && <NotificationBell userId={user.id} />}
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-600 hover:text-gray-900 p-2 focus:outline-none"
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-b border-gray-100 shadow-lg absolute w-full top-16 left-0">
                    <div className="px-4 pt-2 pb-6 space-y-1">
                        <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Home</Link>
                        <Link href="/rooms" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Find Rooms</Link>
                        <Link href="/libraries" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Libraries</Link>
                        <Link href="/shops" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Nearby Shops</Link>
                        <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">About</Link>
                        <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Contact</Link>
                        <Link href="/help" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-3 rounded-md text-base font-medium text-gray-900 hover:bg-gray-50">Help & Support</Link>
                        
                        <div className="border-t border-gray-100 my-2 pt-4 space-y-3">
                            {!loading && user ? (
                                <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 bg-gray-100 text-gray-900 font-bold rounded-xl hover:bg-gray-200 border border-gray-200">Go to Dashboard</Link>
                            ) : (
                                <>
                                    <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 border border-gray-200 text-gray-900 font-bold rounded-xl hover:bg-gray-50">Sign In / Log In</Link>
                                    <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-3 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white font-bold rounded-xl hover:opacity-90">Sign Up</Link>
                                </>
                            )}
                            
                            <Link 
                                href={!user ? '/login' : user.role === 'owner' ? '/list-room' : '/become-a-host'} 
                                onClick={() => setIsMobileMenuOpen(false)} 
                                className={`block w-full text-center px-4 py-3 text-white font-bold rounded-xl ${
                                    user?.role === 'owner' ? 'bg-gradient-to-r from-[#E83A30] to-[#F0994E] hover:opacity-90' : 'bg-gray-900 hover:bg-gray-800'
                                }`}
                            >
                                List Room
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* Brand color strip */}
            <div className="h-[3px] bg-gradient-to-r from-[#E83A30] to-[#F0994E]"></div>
        </nav>
    );
}
