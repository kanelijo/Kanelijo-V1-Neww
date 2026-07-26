'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, User, Building2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function BottomNav() {
    const pathname = usePathname()
    const { user, loading } = useAuth()

    useEffect(() => {
        // Scroll slightly on load to auto-hide mobile browser address/navigation bar
        const timer = setTimeout(() => {
            if (window.scrollY === 0) {
                window.scrollTo(0, 1)
            }
        }, 600)
        return () => clearTimeout(timer)
    }, [pathname])

    // Hide on auth/listing form pages for cleaner UX
    const hiddenPaths = ['/login', '/signup', '/complete-profile', '/verify-otp']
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
        { key: 'home', label: 'Home', icon: Home, href: '/' },
        { key: 'explore', label: 'Explore', icon: Search, href: '/rooms' },
        { key: 'add', label: 'List', icon: Plus, href: addHref },
        { key: 'property', label: 'Property', icon: Building2, href: '/properties' },
        { key: 'profile', label: 'Profile', icon: User, href: profileHref },
    ]

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-gray-200 safe-area-bottom">
            <div className="flex items-stretch h-[60px]">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.key
                    const Icon = tab.icon
                    const isAddButton = tab.key === 'add'

                    return (
                        <Link
                            key={tab.key}
                            href={tab.href}
                            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative
                                ${isAddButton ? '' : isActive ? 'text-[#E83A30]' : 'text-gray-400'}
                            `}
                        >
                            {isAddButton ? (
                                /* Floating-style center "List" button */
                                <>
                                    <div className="absolute -top-4 w-12 h-12 rounded-full bg-[#E83A30] flex items-center justify-center shadow-lg shadow-[#E83A30]/30 border-[3px] border-white">
                                        <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
                                    </div>
                                    <span className="absolute bottom-1 text-[10px] font-semibold text-gray-400">
                                        List
                                    </span>
                                </>
                            ) : (
                                <>
                                    {/* Active indicator dot */}
                                    {isActive && (
                                        <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-[#E83A30] rounded-b-full" />
                                    )}
                                    <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                                    <span className={`text-[10px] font-semibold tracking-wide ${isActive ? 'text-[#E83A30]' : 'text-gray-400'}`}>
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
