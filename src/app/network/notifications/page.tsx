'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { getNotifications } from './actions'
import { ArrowLeft, Heart, MessageCircle, UserPlus, Bell, Loader2 } from 'lucide-react'
import Link from 'next/link'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d`
    return `${Math.floor(days / 7)}w`
}

export default function NotificationsPage() {
    const supabase = createClient()
    const [notifications, setNotifications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [userId, setUserId] = useState<string | null>(null)

    useEffect(() => {
        const load = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return
            setUserId(user.id)
            const data = await getNotifications(user.id)
            setNotifications(data)
            setLoading(false)
        }
        load()
    }, [])

    const getIcon = (type: string) => {
        switch (type) {
            case 'follow': return <UserPlus className="w-4 h-4 text-white" />
            case 'like': return <Heart className="w-4 h-4 text-white fill-white" />
            case 'comment': return <MessageCircle className="w-4 h-4 text-white" />
            default: return <Bell className="w-4 h-4 text-white" />
        }
    }

    const getIconBg = (type: string) => {
        switch (type) {
            case 'follow': return 'bg-blue-500'
            case 'like': return 'bg-[#E83A30]'
            case 'comment': return 'bg-green-500'
            default: return 'bg-gray-500'
        }
    }

    // Group: Today, This Week, Earlier
    const now = Date.now()
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 7)

    const today = notifications.filter(n => new Date(n.createdAt) >= todayStart)
    const thisWeek = notifications.filter(n => new Date(n.createdAt) >= weekStart && new Date(n.createdAt) < todayStart)
    const earlier = notifications.filter(n => new Date(n.createdAt) < weekStart)

    const renderGroup = (title: string, items: any[]) => {
        if (items.length === 0) return null
        return (
            <div className="mb-6">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 px-4 mb-3">{title}</h3>
                <div className="space-y-1">
                    {items.map((n, i) => (
                        <Link
                            key={`${n.type}-${n.id}-${i}`}
                            href={n.type === 'follow' ? `/network/profile/${n.userId}` : '/network/feed'}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                        >
                            {/* Avatar */}
                            <div className="relative flex-shrink-0">
                                <div className="w-11 h-11 rounded-full bg-gray-200 overflow-hidden">
                                    {n.avatar ? (
                                        <img src={n.avatar} alt={n.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#E83A30] to-[#F0994E] flex items-center justify-center text-white font-black text-lg">
                                            {n.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                {/* Type icon badge */}
                                <div className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full ${getIconBg(n.type)} flex items-center justify-center border-2 border-white`}>
                                    {getIcon(n.type)}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900">
                                    <span className="font-bold">{n.name}</span>
                                    {n.username && <span className="text-gray-400 ml-1">@{n.username}</span>}
                                    {' '}<span className="text-gray-600">{n.message}</span>
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5 font-medium">{timeAgo(n.createdAt)}</p>
                            </div>

                            {/* Follow back hint for follow type */}
                            {n.type === 'follow' && (
                                <div className="flex-shrink-0">
                                    <span className="px-3 py-1.5 bg-gradient-to-r from-[#E83A30] to-[#F0994E] text-white text-xs font-bold rounded-lg">
                                        View
                                    </span>
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white pb-24">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
                    <Link href="/network/feed" className="p-2 -ml-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                    </Link>
                    <h1 className="text-lg font-black text-gray-900">Notifications</h1>
                </div>
            </div>

            <div className="max-w-lg mx-auto pt-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-[#E83A30]" />
                        <p className="text-sm text-gray-400 font-medium">Loading notifications...</p>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                            <Bell className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No Notifications Yet</h3>
                        <p className="text-sm text-gray-500 font-medium">
                            When people follow you, like or comment on your posts, you'll see it here.
                        </p>
                    </div>
                ) : (
                    <>
                        {renderGroup('Today', today)}
                        {renderGroup('This Week', thisWeek)}
                        {renderGroup('Earlier', earlier)}
                    </>
                )}
            </div>

            {!loading && <ZenZaBottomNav />}
        </div>
    )
}
