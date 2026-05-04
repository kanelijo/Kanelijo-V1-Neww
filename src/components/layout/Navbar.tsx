"use client";

import Link from "next/link";
import Image from "next/image";
import { User, Menu, X, LayoutDashboard, ChevronDown, Hexagon } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false })
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { user, loading } = useAuth();

    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    if (pathname === '/login' || pathname === '/signup' || pathname === '/complete-profile') {
        return null;
    }

    // ZenZa pages: show only floating hamburger + theme toggle
    const isZenZa = pathname === '/network' || pathname.startsWith('/network/');

    if (isZenZa) {
        return (
            <>
                {/* Floating ZenZa controls — transparent background, no stacking */}
                <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
                    <div className="max-w-lg mx-auto px-4">
                        <div className="flex items-center justify-between h-14">
                            {/* Hamburger (Left) */}
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="pointer-events-auto p-2 -ml-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-md transition-colors"
                                aria-label="Toggle menu"
                            >
                                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>

                            {/* Theme Toggle (Right) */}
                            <div className="pointer-events-auto flex items-center gap-2">
                                <ThemeToggle />
                            </div>
                        </div>
                    </div>
                </div>

                {/* ZenZa slide-down drawer */}
                {isMobileMenuOpen && (
                    <div className="fixed top-14 left-0 right-0 z-40 bg-white dark:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#262626] px-4 py-4 space-y-1 shadow-lg">
                        <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">← Back to Kanelijo</Link>
                        <Link href="/network" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">ZenZa Home</Link>
                        <Link href="/network/feed" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">Feed</Link>
                        <Link href="/network/discover" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">Discover</Link>
                        <Link href="/network/messages" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">Messages</Link>
                        <Link href="/network/notifications" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">Notifications</Link>
                        {!loading && user && (
                            <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626] rounded-md transition-colors">
                                <LayoutDashboard className="w-4 h-4" /> Dashboard
                            </Link>
                        )}
                    </div>
                )}
            </>
        );
    }

    // Regular Kanelijo Navbar (NO ThemeToggle)
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 w-full">

            {/* Main Nav Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
                        <Image src="/main-logo.jpeg" alt="Kanelijo Logo" width={32} height={32} className="group-hover:scale-110 transition-transform rounded-md" />
                        <span className="text-xl font-black tracking-tight">
                            <span className="text-gray-900 transition-colors group-hover:text-black">Kane</span><span className="text-[#E83A30]">lijo</span>
                        </span>
                    </Link>

                    {/* Desktop Center Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link href="/rooms" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/rooms' ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Find Rooms
                        </Link>
                        <Link href="/properties" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/properties' || pathname.startsWith('/properties/') ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Real Estate
                        </Link>
                        <Link href="/education" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/education' || pathname.startsWith('/education/') ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Education
                        </Link>
                        <Link href="/network" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/network' || pathname.startsWith('/network/') ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            ZenZa
                        </Link>
                        <Link href="/contact" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/contact' ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Contact
                        </Link>
                    </div>

                    {/* Desktop Right — NO ThemeToggle */}
                    <div className="hidden md:flex items-center gap-3">
                        {!loading && user ? (
                            <>
                                <NotificationBell userId={user.id} />
                                <Link
                                    href="/dashboard"
                                    className="whitespace-nowrap flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    Dashboard
                                </Link>
                            </>
                        ) : (
                            <Link
                                href="/login"
                                className="whitespace-nowrap flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                            >
                                <User className="w-4 h-4" />
                                Log in
                            </Link>
                        )}

                        {!user && (
                            <Link href="/quick-list" className="whitespace-nowrap px-5 py-2 text-sm font-bold text-black border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors shadow-sm">
                                Quick List (No Login)
                            </Link>
                        )}
                        <Link
                            href={!user ? '/login' : user.role === 'owner' ? '/list-property' : '/become-a-host'}
                            className="whitespace-nowrap px-5 py-2 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors shadow-sm"
                        >
                            List Property
                        </Link>
                        <Link
                            href={!user ? '/signup' : user.role === 'owner' ? '/list-room' : '/become-a-host'}
                            className="whitespace-nowrap px-5 py-2 text-sm font-bold text-white bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm"
                        >
                            {!user ? 'Sign up free' : 'List Room'}
                        </Link>
                    </div>

                    {/* Mobile: Bell + Hamburger (NO ThemeToggle) */}
                    <div className="flex items-center gap-2 md:hidden">
                        {!loading && user && <NotificationBell userId={user.id} />}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Drawer */}
            {isMobileMenuOpen && (
                <div className="md:hidden fixed inset-0 top-[64px] z-40 bg-white px-4 py-4 space-y-1 overflow-y-auto pb-24 shadow-xl">
                    <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">Home</Link>
                    <Link href="/rooms" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">Find Rooms</Link>
                    <Link href="/properties" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">Real Estate</Link>
                    <Link href="/education" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">Education</Link>
                    <Link href="/network" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">ZenZa</Link>
                    <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">Contact</Link>

                    <div className="pt-3 border-t border-gray-100 space-y-2">
                        {!loading && user ? (
                            <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                                <LayoutDashboard className="w-4 h-4" /> Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 text-sm font-bold text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Log in</Link>
                                <Link href="/signup" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 text-sm font-bold text-white bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm">Sign up free</Link>
                            </>
                        )}
                        {!user && (
                            <Link href="/quick-list" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 text-sm font-bold text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors">
                                Quick List (No Login)
                            </Link>
                        )}
                        <Link
                            href={!user ? '/login' : user.role === 'owner' ? '/list-property' : '/become-a-host'}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block w-full text-center px-4 py-2.5 text-sm font-bold text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            List Property
                        </Link>
                        <Link
                            href={!user ? '/login' : user.role === 'owner' ? '/list-room' : '/become-a-host'}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="block w-full text-center px-4 py-2.5 text-sm font-bold text-white bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm"
                        >
                            List Room
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
