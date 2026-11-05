"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { User, LayoutDashboard, Shield, Menu, X, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false });

export default function Navbar() {
    const pathname = usePathname();
    const { user, loading } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Auto-close mobile menu when changing routes
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    // Isolated pages: Login, Signup, Complete Profile, and standalone apps/Team43 have their own dedicated header
    if (pathname === '/login' || pathname === '/signup' || pathname === '/complete-profile' || pathname === '/securebox' || pathname === '/team43') {
        return null;
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/80 w-full transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo & Brand matching SecureBox style */}
                    <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
                        <Image
                            src="/main-logo.jpeg"
                            alt="Kanelijo Logo"
                            width={28}
                            height={28}
                            className="group-hover:scale-105 transition-transform rounded-md shadow-2xs"
                        />
                        <span className="text-xs font-black tracking-widest uppercase text-stone-900 group-hover:text-black">
                            KANELIJO
                        </span>
                    </Link>

                    {/* Desktop Center Nav — pill navigation */}
                    <div className="hidden md:flex items-center gap-1.5">
                        <Link
                            prefetch={true}
                            href="/rooms"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full ${
                                pathname === '/rooms'
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Find Rooms
                        </Link>

                        <Link
                            prefetch={true}
                            href="/properties"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full ${
                                pathname === '/properties' || pathname.startsWith('/properties/')
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Properties
                        </Link>

                        <Link
                            prefetch={true}
                            href="/education"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full ${
                                pathname === '/education' || pathname.startsWith('/education/')
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Education
                        </Link>

                        <Link
                            href="/team43"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full ${
                                pathname === '/team43'
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Team43
                        </Link>

                        <Link
                            prefetch={true}
                            href="/blog"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full flex items-center gap-1.5 ${
                                pathname === '/blog' || pathname.startsWith('/blog/')
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            <span>Gazette</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38] animate-pulse" title="Latest Stories" />
                        </Link>

                        <Link
                            href="/contact"
                            className={`whitespace-nowrap px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-all rounded-full ${
                                pathname === '/contact'
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Contact
                        </Link>

                        <Link
                            href="/securebox"
                            className="whitespace-nowrap px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-700 hover:text-black hover:bg-stone-200/60 rounded-full transition-all flex items-center gap-1.5 ml-1"
                        >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38]" />
                            <span>SecureBox</span>
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338]">New</span>
                        </Link>
                    </div>

                    {/* Desktop Right Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        {!loading && user ? (
                            <>
                                <NotificationBell userId={user.id} />
                                <Link
                                    href="/dashboard"
                                    className="whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    Dashboard
                                </Link>
                                <Link
                                    href="/referral"
                                    className="whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                                >
                                    🤝 Referral
                                </Link>
                            </>
                        ) : (
                            <Link
                                href="/login"
                                className="whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                            >
                                <User className="w-3.5 h-3.5" />
                                Log in
                            </Link>
                        )}

                        {!user && (
                            <Link
                                href="/quick-list"
                                className="whitespace-nowrap px-4 py-2 text-xs font-bold text-stone-800 bg-white border border-stone-200 hover:bg-stone-50 rounded-full transition-all shadow-2xs"
                            >
                                Quick List
                            </Link>
                        )}

                        <Link
                            href={!user ? '/signup' : (user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'}
                            className="whitespace-nowrap px-5 py-2 text-xs font-bold text-white bg-[#111111] hover:bg-black rounded-full transition-all shadow-sm active:scale-95"
                        >
                            {!user ? 'Sign up free' : 'List Room'}
                        </Link>
                    </div>

                    {/* Mobile Right — Hamburger toggle + Notifications */}
                    <div className="flex items-center gap-1.5 md:hidden">
                        {!loading && user && <NotificationBell userId={user.id} />}
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                            className="p-2 rounded-xl text-stone-800 hover:text-black hover:bg-stone-200/60 active:scale-95 transition-all focus:outline-none"
                            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={isMobileMenuOpen}
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-5 h-5 text-stone-900" />
                            ) : (
                                <Menu className="w-5 h-5 text-stone-900" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown Menu Drawer */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-stone-200/80 bg-[#FAF9F6] shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto px-4 py-4 space-y-3">
                    {/* Featured Team43 Card */}
                    <Link
                        href="/team43"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block p-3.5 rounded-2xl bg-[#141518] text-white hover:bg-black transition-all shadow-md group border border-stone-800"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-black text-xs text-[#E05A38] group-hover:scale-105 transition-transform">
                                    43
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-xs font-black tracking-widest uppercase text-white">TEAM43</span>
                                        <span className="px-1.5 py-0.5 rounded-full bg-[#E05A38] text-[9px] font-bold text-white uppercase tracking-wider">Engineering</span>
                                    </div>
                                    <p className="text-[11px] text-stone-400 font-medium">Kanelijo Core, Labs &amp; Products</p>
                                </div>
                            </div>
                            <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                        </div>
                    </Link>

                    {/* Featured SecureBox App Link */}
                    <Link
                        href="/securebox"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-between p-3 rounded-xl bg-white border border-stone-200/90 hover:border-[#E05A38]/40 transition-all shadow-2xs group"
                    >
                        <div className="flex items-center gap-2.5">
                            <span className="w-2 h-2 rounded-full bg-[#E05A38]" />
                            <div>
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-bold uppercase tracking-wider text-stone-900 group-hover:text-[#E05A38] transition-colors">SecureBox App</span>
                                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-[#FDECE7] text-[#D95338]">New</span>
                                </div>
                                <p className="text-[11px] text-stone-500 font-medium">Android APK &amp; Web Conversation</p>
                            </div>
                        </div>
                        <span className="text-xs font-bold text-[#E05A38]">Get App →</span>
                    </Link>

                    {/* Navigation Links Grid */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <Link
                            href="/rooms"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center ${
                                pathname === '/rooms'
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            Find Rooms
                        </Link>
                        <Link
                            href="/properties"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center ${
                                pathname === '/properties' || pathname.startsWith('/properties/')
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            Properties
                        </Link>
                        <Link
                            href="/education"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center ${
                                pathname === '/education' || pathname.startsWith('/education/')
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            Education
                        </Link>
                        <Link
                            href="/blog"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center flex items-center justify-center gap-1.5 ${
                                pathname === '/blog' || pathname.startsWith('/blog/')
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            <span>Gazette</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E05A38] animate-pulse" />
                        </Link>
                        <Link
                            href="/contact"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center ${
                                pathname === '/contact'
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            Contact
                        </Link>
                        <Link
                            href="/referral"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`p-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all text-center ${
                                pathname === '/referral'
                                    ? 'bg-[#FDECE7] border-[#D95338] text-[#D95338]'
                                    : 'bg-white border-stone-200/80 text-stone-700 hover:text-black hover:border-stone-300'
                            }`}
                        >
                            🤝 Referral
                        </Link>
                    </div>

                    {/* Mobile Action Buttons */}
                    <div className="pt-2 border-t border-stone-200/80 space-y-2">
                        {!loading && user ? (
                            <div className="grid grid-cols-2 gap-2">
                                <Link
                                    href="/dashboard"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-white border border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-800 hover:bg-stone-50"
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    Dashboard
                                </Link>
                                <Link
                                    href={(user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center justify-center py-2.5 px-3 rounded-full bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-black"
                                >
                                    List Room
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <Link
                                        href="/login"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-white border border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-800 hover:bg-stone-50"
                                    >
                                        <User className="w-3.5 h-3.5" />
                                        Log in
                                    </Link>
                                    <Link
                                        href="/quick-list"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="flex items-center justify-center py-2.5 px-3 rounded-full bg-white border border-stone-200 text-xs font-bold uppercase tracking-wider text-stone-800 hover:bg-stone-50"
                                    >
                                        Quick List
                                    </Link>
                                </div>
                                <Link
                                    href="/signup"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block text-center py-2.5 px-3 rounded-full bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-black shadow-sm"
                                >
                                    Sign up free
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
