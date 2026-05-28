'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Plus, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const tabs = [
    { key: 'home', label: 'Home', icon: Home, href: '/' },
    { key: 'explore', label: 'Explore', icon: Search, href: '/rooms' },
    { key: 'add', label: 'Add', icon: Plus, href: '' }, // Dynamic — resolved at render
    { key: 'profile', label: 'Profile', icon: User, href: '' }, // Dynamic — resolved at render
]

export default function BottomNav() {
    const pathname = usePathname()
    const { user, loading } = useAuth()

    // Hide on auth/listing form pages for cleaner UX
    const hiddenPaths = ['/login', '/signup', '/complete-profile', '/verify-otp']
    if (hiddenPaths.includes(pathname)) return null

    // Resolve dynamic hrefs based on auth state
    const addHref = user
        ? user.role === 'owner' ? '/list-room' : '/become-a-host'
        : '/quick-list'

    const profileHref = user ? '/dashboard' : '/login'

    // Which tab is active?
    const getActive = () => {
        if (pathname === '/') return 'home'
        if (
            pathname.startsWith('/rooms') ||
            pathname.startsWith('/properties') ||
            pathname.startsWith('/libraries') ||
            pathname.startsWith('/shops') ||
            pathname.startsWith('/education')
        ) return 'explore'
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

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white border-t border-gray-200 safe-area-bottom">
            <div className="flex items-stretch h-16">
                {tabs.map(tab => {
                    const isActive = activeTab === tab.key
                    const href = tab.key === 'add' ? addHref
                        : tab.key === 'profile' ? profileHref
                        : tab.href
                    const Icon = tab.icon
                    const isAddButton = tab.key === 'add'

                    return (
                        <Link
                            key={tab.key}
                            href={href}
                            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative
                                ${isAddButton ? '' : isActive ? 'text-[#E83A30]' : 'text-gray-400'}
                            `}
                        >
                            {isAddButton ? (
                                /* Floating-style center "Add" button */
                                <div className="absolute -top-5 w-14 h-14 rounded-full bg-[#E83A30] flex items-center justify-center shadow-lg shadow-[#E83A30]/30 border-4 border-white">
                                    <Plus className="w-7 h-7 text-white" strokeWidth={2.5} />
                                </div>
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

                            {/* Label under the Add button */}
                            {isAddButton && (
                                <span className="absolute bottom-1.5 text-[10px] font-semibold text-gray-400">
                                    Add
                                </span>
                            )}
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
