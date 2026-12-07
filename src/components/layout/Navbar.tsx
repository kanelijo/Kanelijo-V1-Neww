"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
// Icons replaced with Font Awesome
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

    // Isolated pages: Login, Signup, Complete Profile, and Blog have no global header
    if (
        pathname === '/login' ||
        pathname === '/signup' ||
        pathname === '/complete-profile' ||
        pathname === '/blog' ||
        pathname.startsWith('/blog/') ||
        pathname.startsWith('/dev')
    ) {
        return null;
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200/80 w-full transition-colors pt-[env(safe-area-inset-top,0px)]">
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
                        <span className="font-brand text-base font-extrabold tracking-tight text-stone-900 group-hover:text-[#E05A38] transition-colors">
                            Kane<span className="text-[#E83A30]">lijo</span>
                        </span>
                    </Link>

                    {/* Desktop Center Nav — pill navigation */}
                    <div className="hidden md:flex items-center gap-1.5">
                        <Link
                            prefetch={true}
                            href="/rooms"
                            className={`font-brand whitespace-nowrap px-3.5 py-1.5 text-[13px] font-semibold tracking-tight transition-all rounded-full ${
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
                            className={`font-brand whitespace-nowrap px-3.5 py-1.5 text-[13px] font-semibold tracking-tight transition-all rounded-full ${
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
                            className={`font-brand whitespace-nowrap px-3.5 py-1.5 text-[13px] font-semibold tracking-tight transition-all rounded-full ${
                                pathname === '/education' || pathname.startsWith('/education/')
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Education
                        </Link>

                        <Link
                            href="/contact"
                            className={`font-brand whitespace-nowrap px-3.5 py-1.5 text-[13px] font-semibold tracking-tight transition-all rounded-full ${
                                pathname === '/contact'
                                    ? 'text-[#D95338] bg-[#FDECE7]'
                                    : 'text-stone-600 hover:text-black hover:bg-stone-200/60'
                            }`}
                        >
                            Contact
                        </Link>
                    </div>

                    {/* Desktop Right Actions */}
                    <div className="hidden md:flex items-center gap-3">
                        {!loading && user ? (
                            <>
                                <NotificationBell userId={user.id} />
                                <Link
                                    href="/dashboard"
                                    className="font-brand whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold tracking-tight text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                                >
                                    <i className="fa-solid fa-table-columns text-xs" />
                                    Dashboard
                                </Link>
                                <Link
                                    href="/referral"
                                    className="font-brand whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold tracking-tight text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                                >
                                    🤝 Referral
                                </Link>
                            </>
                        ) : (
                            <Link
                                href="/login"
                                className="font-brand whitespace-nowrap flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold tracking-tight text-stone-600 hover:text-black hover:bg-stone-200/60 rounded-full transition-all"
                            >
                                <i className="fa-solid fa-user text-xs" />
                                Log in
                            </Link>
                        )}

                        {!user && (
                            <Link
                                href="/quick-list"
                                className="font-brand whitespace-nowrap px-4 py-2 text-[13px] font-semibold tracking-tight text-stone-800 bg-white border border-stone-200 hover:bg-stone-50 rounded-full transition-all shadow-2xs"
                            >
                                Quick List
                            </Link>
                        )}

                        <Link
                            href={!user ? '/signup' : (user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'}
                            className="font-brand whitespace-nowrap px-5 py-2 text-[13px] font-semibold tracking-tight text-white bg-[#111111] hover:bg-black rounded-full transition-all shadow-sm active:scale-95"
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
                                <i className="fa-solid fa-xmark text-lg text-stone-900" />
                            ) : (
                                <i className="fa-solid fa-bars text-lg text-stone-900" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Dropdown Menu Drawer */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-stone-200/80 bg-[#FAF9F6] shadow-xl px-5 py-4 space-y-3">
                    {!loading && user ? (
                        <div className="space-y-2">
                            <Link
                                href="/dashboard"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="font-brand block w-full py-2.5 px-4 rounded-full bg-white border border-stone-200 text-center text-sm font-semibold tracking-tight text-stone-800 hover:bg-stone-50 transition-colors shadow-2xs"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href={(user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="font-brand block w-full py-2.5 px-4 rounded-full bg-[#111111] text-white text-center text-sm font-semibold tracking-tight hover:bg-black transition-colors shadow-sm"
                            >
                                List Room
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Link
                                href="/login"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="font-brand block w-full py-2.5 px-4 rounded-full bg-white border border-stone-200 text-center text-sm font-semibold tracking-tight text-stone-800 hover:bg-stone-50 transition-colors shadow-2xs"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/signup"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="font-brand block w-full py-2.5 px-4 rounded-full bg-[#111111] text-white text-center text-sm font-semibold tracking-tight hover:bg-black transition-colors shadow-sm"
                            >
                                Sign up
                            </Link>
                        </div>
                    )}

                    <Link
                        href="/properties"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="font-brand block w-full py-2.5 px-4 rounded-full bg-white border border-stone-200 text-center text-sm font-semibold tracking-tight text-stone-800 hover:bg-stone-50 transition-colors shadow-2xs"
                    >
                        Properties
                    </Link>

                    <Link
                        href="/rooms"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="font-brand block w-full py-2.5 px-4 rounded-full bg-white border border-stone-200 text-center text-sm font-semibold tracking-tight text-stone-800 hover:bg-stone-50 transition-colors shadow-2xs"
                    >
                        Stay &amp; Rooms
                    </Link>

                    <Link
                        href="/contact"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="font-brand block w-full py-2.5 px-4 rounded-full bg-white border border-stone-200 text-center text-sm font-semibold tracking-tight text-stone-800 hover:bg-stone-50 transition-colors shadow-2xs"
                    >
                        Contact
                    </Link>
                </div>
            )}
        </nav>
    );
}
