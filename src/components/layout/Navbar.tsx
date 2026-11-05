"use client";

import Link from "next/link";
import Image from "next/image";
import { User, LayoutDashboard, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false });

export default function Navbar() {
    const pathname = usePathname();
    const { user, loading } = useAuth();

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

                    {/* Mobile Right — Keep only Team43 on mobile */}
                    <div className="flex items-center gap-2 md:hidden">
                        <Link
                            href="/team43"
                            className="px-3 py-1.5 rounded-full bg-[#141518] text-white text-[10px] font-black uppercase tracking-wider shadow-2xs"
                        >
                            Team43
                        </Link>
                        {!loading && user && <NotificationBell userId={user.id} />}
                    </div>
                </div>
            </div>
        </nav>
    );
}
