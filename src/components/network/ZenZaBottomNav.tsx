'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, MessageCircle, User } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function ZenZaBottomNav() {
    const pathname = usePathname()
    const [unreadCount, setUnreadCount] = useState(0)
    const [userId, setUserId] = useState<string | null>(null)
    const supabase = createClient()
    const initRef = useRef(false)

    useEffect(() => {
        if (initRef.current) return
        initRef.current = true

        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            setUserId(user.id)

            const { count } = await supabase
                .from('network_messages')
                .select('*', { count: 'exact', head: true })
                .eq('receiver_id', user.id)
                .eq('is_read', false)
            setUnreadCount(count || 0)
        }
        init()

        const channel = supabase.channel('zenza-unread')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'network_messages' }, async () => {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return
                const { count } = await supabase.from('network_messages').select('*', { count: 'exact', head: true }).eq('receiver_id', user.id).eq('is_read', false)
                setUnreadCount(count || 0)
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'network_messages' }, async () => {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return
                const { count } = await supabase.from('network_messages').select('*', { count: 'exact', head: true }).eq('receiver_id', user.id).eq('is_read', false)
                setUnreadCount(count || 0)
            })
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [])

    const profileHref = userId ? `/network/profile/${userId}` : '/network/profile'

    const tabs = [
        { href: '/network/feed', icon: Home, label: 'Home' },
        { href: '/network/discover', icon: Search, label: 'Search' },
        { href: '/network/messages', icon: MessageCircle, label: 'Messages', badge: unreadCount },
        { href: profileHref, icon: User, label: 'Profile' },
    ]

    const isActive = (href: string) => {
        if (href === '/network/feed') return pathname === '/network/feed' || pathname === '/network'
        if (href.startsWith('/network/profile')) return pathname.startsWith('/network/profile')
        return pathname.startsWith(href)
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-[#1A1A1A] border-t border-gray-200 dark:border-[#363636] md:max-w-lg md:mx-auto md:rounded-t-2xl md:shadow-2xl">
            <div className="flex items-center justify-around h-14">
                {tabs.map(tab => {
                    const active = isActive(tab.href)
                    const Icon = tab.icon
                    return (
                        <Link key={tab.label} href={tab.href} prefetch={true} className="relative flex flex-col items-center justify-center w-full h-full group">
                            <div className="relative">
                                <Icon
                                    className={`w-6 h-6 transition-all ${active ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600'}`}
                                    strokeWidth={active ? 2.5 : 1.5}
                                    fill={active ? 'currentColor' : 'none'}
                                />
                                {tab.badge !== undefined && tab.badge > 0 && (
                                    <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] bg-[#E83A30] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 shadow-sm">
                                        {tab.badge > 99 ? '99+' : tab.badge}
                                    </span>
                                )}
                            </div>
                            <span className={`text-[10px] mt-0.5 font-semibold ${active ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>{tab.label}</span>
                        </Link>
                    )
                })}
            </div>
            <div className="h-[env(safe-area-inset-bottom)]" />
        </nav>
    )
}

