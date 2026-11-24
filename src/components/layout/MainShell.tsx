'use client'

import { usePathname } from 'next/navigation'

// Routes where Navbar and BottomNav are hidden
const ISOLATED_ROUTES = [
    '/login',
    '/signup',
    '/complete-profile',
    '/securebox',
    '/team43',
    '/blog',
    '/dev-dashboard',
    '/dev',
]

export default function MainShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const isIsolated =
        ISOLATED_ROUTES.some((route) => pathname === route) ||
        pathname.startsWith('/blog/') ||
        pathname.startsWith('/dev-dashboard')

    return (
        <main className={isIsolated ? 'flex-grow min-h-screen pt-[env(safe-area-inset-top,0px)]' : 'flex-grow min-h-screen pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-20 md:pb-0'}>
            {children}
        </main>
    )
}
