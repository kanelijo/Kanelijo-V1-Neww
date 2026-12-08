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
            // Check old messages table
            const { count: oldCount } = await supabase
                .from('messages')
                .select('id', { count: 'exact', head: true })
                .eq('receiver_id', userId)
                .eq('read', false)

            // Check Founders Hub messages
            const { count: hubCount } = await supabase
                .from('network_messages')
                .select('id', { count: 'exact', head: true })
                .eq('receiver_id', userId)
                .eq('is_read', false)

            setUnreadCount((oldCount || 0) + (hubCount || 0))
        }

        fetchUnread()

        // Watch old messages
        const channel1 = supabase
            .channel(`notif_old_${userId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                setUnreadCount(prev => prev + 1)
            })
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                fetchUnread()
            })
            .subscribe()

        // Watch Founders Hub messages in realtime
        const channel2 = supabase
            .channel(`notif_hub_${userId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'network_messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                setUnreadCount(prev => prev + 1)
            })
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'network_messages',
                filter: `receiver_id=eq.${userId}`
            }, () => {
                fetchUnread()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel1)
            supabase.removeChannel(channel2)
        }
    }, [userId])

    return (
        <Link
            href="/dashboard"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            aria-label={`Messages ${unreadCount > 0 ? `- ${unreadCount} unread` : ''}`}
        >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-gradient-to-r from-[#FF9F0A] to-[#FF375F] text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}
        </Link>
    )
}
