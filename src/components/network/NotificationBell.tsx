'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

interface NotificationBellProps {
    userId: string
}

export default function NotificationBell({ userId }: NotificationBellProps) {
    const [unreadCount, setUnreadCount] = useState(0)
    const [hasNew, setHasNew] = useState(false)
    const supabase = createClient()
    const lastCheckedRef = useRef<string>(typeof window !== 'undefined' ? localStorage.getItem(`zenza-notif-checked-${userId}`) || new Date(0).toISOString() : new Date(0).toISOString())

    const fetchUnreadCount = async () => {
        try {
            const lastChecked = lastCheckedRef.current

            // Count follows after lastChecked
            const { count: followCount } = await supabase
                .from('zenza_connections')
                .select('*', { count: 'exact', head: true })
                .eq('following_id', userId)
                .gt('created_at', lastChecked)

            // Get my post IDs
            const { data: myPosts } = await supabase
                .from('zenza_posts')
                .select('id')
                .eq('user_id', userId)

            const myPostIds = myPosts?.map(p => p.id) || []
            let likeCount = 0
            let commentCount = 0

            if (myPostIds.length > 0) {
                const [{ count: lc }, { count: cc }] = await Promise.all([
                    supabase.from('zenza_post_likes').select('*', { count: 'exact', head: true }).in('post_id', myPostIds).neq('user_id', userId).gt('created_at', lastChecked),
                    supabase.from('zenza_post_comments').select('*', { count: 'exact', head: true }).in('post_id', myPostIds).neq('user_id', userId).gt('created_at', lastChecked),
                ])
                likeCount = lc || 0
                commentCount = cc || 0
            }

            const total = (followCount || 0) + likeCount + commentCount
            setUnreadCount(total)
            setHasNew(total > 0)
        } catch {}
    }

    useEffect(() => {
        fetchUnreadCount()
        // Poll every 30s
        const interval = setInterval(fetchUnreadCount, 30000)
        return () => clearInterval(interval)
    }, [userId])

    const handleClick = () => {
        // Mark as read
        const now = new Date().toISOString()
        lastCheckedRef.current = now
        if (typeof window !== 'undefined') {
            localStorage.setItem(`zenza-notif-checked-${userId}`, now)
        }
        setUnreadCount(0)
        setHasNew(false)
    }

    return (
        <Link
            href="/network/notifications"
            onClick={handleClick}
            className="relative p-2 text-gray-500 hover:text-gray-800 dark:hover:text-white rounded-xl transition-colors"
        >
            <Bell className={`w-[22px] h-[22px] ${hasNew ? 'text-gray-800 dark:text-white' : ''}`} />

            {/* Notification badge */}
            {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-[#E8623A] text-white text-[10px] font-black rounded-full flex items-center justify-center px-1 animate-in zoom-in-50 duration-200 shadow-lg">
                    {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            )}

            {/* Pulse dot when new (alternative to count) */}
            {hasNew && unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#E8623A] rounded-full animate-ping opacity-75 pointer-events-none" />
            )}
        </Link>
    )
}
