'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
// Icons replaced with Font Awesome
import { useAuth } from '@/hooks/useAuth'

export default function BottomNav() {
    const pathname = usePathname()
    const { user } = useAuth()

    useEffect(() => {
        // Scroll slightly on load to auto-hide mobile browser address/navigation bar
        const timer = setTimeout(() => {
            if (window.scrollY === 0) {
                window.scrollTo(0, 1)
            }
        }, 600)
        return () => clearTimeout(timer)
    }, [pathname])

    // Hide on auth/listing form pages, SecureBox, and Team43 for clean standalone UX
    const hiddenPaths = ['/login', '/signup', '/complete-profile', '/verify-otp', '/securebox', '/team43', '/dev-dashboard', '/dev']
    if (hiddenPaths.includes(pathname)) return null

    // Resolve dynamic hrefs based on auth state
    const addHref = user
        ? (user.role === 'owner' || user.role === 'referrer') ? '/list-room' : '/become-a-host'
        : '/login'

    const profileHref = user ? '/dashboard' : '/login'

    // Which tab is active?
    const getActive = () => {
        if (pathname === '/') return 'home'
        if (
            pathname.startsWith('/rooms') ||
            pathname.startsWith('/libraries') ||
            pathname.startsWith('/shops') ||
            pathname.startsWith('/education')
        ) return 'explore'
        if (
            pathname.startsWith('/properties')
        ) return 'property'
        if (
            pathname.startsWith('/list-room') ||
            pathname.startsWith('/list-library') ||
            pathname.startsWith('/list-property') ||
            pathname.startsWith('/list-shop') ||
            pathname.startsWith('/list-education') ||
            pathname.startsWith('/quick-list')
        ) return 'add'
        if (
            pathname.startsWith('/dashboard') ||
            pathname.startsWith('/login') ||
            pathname.startsWith('/signup')
        ) return 'profile'
        return ''
    }

    const activeTab = getActive()

    const tabs = [
        { key: 'home', label: 'Home', faIcon: 'fa-solid fa-house', href: '/' },
        { key: 'explore', label: 'Explore', faIcon: 'fa-solid fa-magnifying-glass', href: '/rooms' },
        { key: 'add', label: 'List', faIcon: 'fa-solid fa-plus', href: addHref },
        { key: 'property', label: 'Property', faIcon: 'fa-solid fa-building', href: '/properties' },
        { key: 'profile', label: 'Profile', faIcon: 'fa-solid fa-user', href: profileHref },
    ]

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-[#FAF9F6]/95 backdrop-blur-md border-t border-stone-200/80 safe-area-bottom">
            <div className="flex items-stretch h-[60px]">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.key
                    
                    const isAddButton = tab.key === 'add'

                    return (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative
                                ${isAddButton ? '' : isActive ? 'text-[#D95338]' : 'text-stone-400 hover:text-stone-700'}
                            `}
                        >
                            {isAddButton ? (
                                /* Floating-style center "List" button */
                                <>
                                    <div className="absolute -top-4 w-12 h-12 rounded-full bg-[#E05A38] hover:bg-[#d04a28] flex items-center justify-center shadow-lg shadow-[#E05A38]/30 border-[3px] border-[#FAF9F6] active:scale-95 transition-transform">
                                        <i className="fa-solid fa-plus text-white text-base" />
                                    </div>
                                    <span className="absolute bottom-1 text-[10px] font-bold text-stone-500">
                                        List
                                    </span>
                                </>
                            ) : (
                                <>
                                    {/* Active indicator dot */}
                                    {isActive && (
                                        <span className="w-1 h-1 rounded-full bg-[#D95338] absolute top-1.5" />
                                    )}
                                    <i className={`${tab.faIcon} text-base transition-transform ${isActive ? 'scale-110 text-[#D95338]' : 'text-stone-400'}`} />
                                    <span className={`text-[10px] ${isActive ? 'font-black text-[#D95338]' : 'font-medium text-stone-500'}`}>
                                        {tab.label}
                                    </span>
                                </>
                            )}
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
