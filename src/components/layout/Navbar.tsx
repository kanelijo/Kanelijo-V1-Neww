"use client";

import Link from "next/link";
import Image from "next/image";
import { User, LayoutDashboard } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";

const NotificationBell = dynamic(() => import('./NotificationBell'), { ssr: false })

export default function Navbar() {
    const pathname = usePathname();
    const { user, loading } = useAuth();

    if (pathname === '/login' || pathname === '/signup' || pathname === '/complete-profile') {
        return null;
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 w-full">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
                        <Image src="/main-logo.jpeg" alt="Kanelijo Logo" width={32} height={32} className="group-hover:scale-110 transition-transform rounded-md" />
                        <span className="text-xl font-black tracking-tight">
                            <span className="text-gray-900 transition-colors group-hover:text-black">Kane</span><span className="text-[#E83A30]">lijo</span>
                        </span>
                    </Link>

                    {/* Desktop Center Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        <Link prefetch={true} href="/rooms" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/rooms' ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Find Rooms
                        </Link>

                        <Link prefetch={true} href="/properties" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/properties' || pathname.startsWith('/properties/') ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Properties
                        </Link>

                        <Link prefetch={true} href="/education" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/education' || pathname.startsWith('/education/') ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Education
                        </Link>

                        <Link href="/contact" className={`whitespace-nowrap px-4 py-2 text-sm font-semibold transition-colors rounded-md ${pathname === '/contact' ? 'text-[#E83A30] bg-orange-50' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                            Contact
                        </Link>
                    </div>

                    {/* Desktop Right */}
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
                                <Link
                                    href="/referral"
                                    className="whitespace-nowrap flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                                >
                                    🤝 Referral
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
                            href={!user ? '/signup' : (user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'}
                            className="whitespace-nowrap px-5 py-2 text-sm font-bold text-white bg-[#E83A30] hover:bg-[#d03326] rounded-lg transition-colors shadow-sm"
                        >
                            {!user ? 'Sign up free' : 'List Room'}
                        </Link>
                    </div>

                    {/* Mobile Right — Just notification bell, no hamburger (bottom nav handles navigation) */}
                    <div className="flex items-center gap-2 md:hidden">
                        {!loading && user && <NotificationBell userId={user.id} />}
                    </div>
                </div>
            </div>
        </nav>
    );
}

