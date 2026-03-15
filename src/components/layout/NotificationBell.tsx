'use client'

import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

export default function NotificationBell({ userId }: { userId: string }) {
    const supabase = createClient()
    const [unreadCount, setUnreadCount] = useState(0)

    useEffect(() => {
        const fetchUnread = async () => {
            const { count } = await supabase
                .from('messages')
                .select('id', { count: 'exact', head: true })
                .eq('receiver_id', userId)
                .eq('read', false)

            setUnreadCount(count || 0)
        }

        fetchUnread()

        // Watch for new messages in realtime
        const channel = supabase
            .channel(`notif_${userId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                // Increment the count when a new message arrives
                setUnreadCount(prev => prev + 1)
            })
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                // Re-fetch to get accurate read count
                fetchUnread()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [userId])

    return (
        <Link
            href="/dashboard?tab=messages"
            className="relative p-2 text-gray-500 hover:text-gray-900 transition-colors"
            aria-label={`Messages ${unreadCount > 0 ? `- ${unreadCount} unread` : ''}`}
        >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#E83A30] text-white text-[9px] font-black rounded-full flex items-center justify-center shadow-sm animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}
        </Link>
    )
}
