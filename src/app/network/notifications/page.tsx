'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { ArrowLeft, Heart, MessageCircle, UserPlus, Bell } from 'lucide-react'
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

function NotifSkeleton() {
    return (
        <div className="space-y-1 px-4">
            {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-3">
                    <div className="w-11 h-11 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                        <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/3" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function NotificationsPage() {
    const supabase = createClient()
    const [notifications, setNotifications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [userId, setUserId] = useState<string | null>(null)

    useEffect(() => {
        const load = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser()

                if (!user) {
                    // Not logged in — show empty state, don't hang
                    setLoading(false)
                    return
                }

                setUserId(user.id)

                // Fetch all data in parallel using direct client queries (avoids server action failures)
                const [
                    followsRes,
                    myPostsRes,
                ] = await Promise.all([
                    // People who followed me
                    supabase
                        .from('zenza_connections')
                        .select('id, follower_id, created_at, follower:network_profiles!zenza_connections_follower_id_fkey(full_name, avatar_url, username)')
                        .eq('following_id', user.id)
                        .order('created_at', { ascending: false })
                        .limit(30),
                    // My post IDs
                    supabase
                        .from('zenza_posts')
                        .select('id')
                        .eq('user_id', user.id),
                ])

                const notifs: any[] = []

                // Follows
                for (const f of followsRes.data || []) {
                    const follower = Array.isArray(f.follower) ? f.follower[0] : f.follower
                    notifs.push({
                        type: 'follow',
                        id: f.id,
                        userId: f.follower_id,
                        name: follower?.full_name || 'Someone',
                        avatar: follower?.avatar_url,
                        username: follower?.username,
                        message: 'started following you',
                        createdAt: f.created_at,
                    })
                }

                const myPostIds = myPostsRes.data?.map(p => p.id) || []

                if (myPostIds.length > 0) {
                    const [likesRes, commentsRes] = await Promise.all([
                        supabase
                            .from('zenza_post_likes')
                            .select('id, post_id, user_id, created_at, liker:network_profiles!zenza_post_likes_user_id_fkey(full_name, avatar_url, username)')
                            .in('post_id', myPostIds)
                            .neq('user_id', user.id)
                            .order('created_at', { ascending: false })
                            .limit(30),
                        supabase
                            .from('zenza_post_comments')
                            .select('id, post_id, user_id, content, created_at, commenter:network_profiles!zenza_post_comments_user_id_fkey(full_name, avatar_url, username)')
                            .in('post_id', myPostIds)
                            .neq('user_id', user.id)
                            .order('created_at', { ascending: false })
                            .limit(30),
                    ])

                    for (const l of likesRes.data || []) {
                        const liker = Array.isArray(l.liker) ? l.liker[0] : l.liker
                        notifs.push({
                            type: 'like',
                            id: l.id,
                            userId: l.user_id,
                            postId: l.post_id,
                            name: liker?.full_name || 'Someone',
                            avatar: liker?.avatar_url,
                            username: liker?.username,
                            message: 'liked your post',
                            createdAt: l.created_at,
                        })
                    }

                    for (const c of commentsRes.data || []) {
                        const commenter = Array.isArray(c.commenter) ? c.commenter[0] : c.commenter
                        notifs.push({
                            type: 'comment',
                            id: c.id,
                            userId: c.user_id,
                            postId: c.post_id,
                            name: commenter?.full_name || 'Someone',
                            avatar: commenter?.avatar_url,
                            username: commenter?.username,
                            message: `commented: "${c.content?.substring(0, 40)}${(c.content?.length || 0) > 40 ? '...' : ''}"`,
                            createdAt: c.created_at,
                        })
                    }
                }

                // Sort newest first
                notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                setNotifications(notifs.slice(0, 60))
            } catch (err) {
                console.error('Notification load error:', err)
                // Always stop loading on error
            } finally {
                setLoading(false)
            }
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
            case 'like': return 'bg-[#E8623A]'
            case 'comment': return 'bg-green-500'
            default: return 'bg-gray-500'
        }
    }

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
                <div className="space-y-0.5">
                    {items.map((n, i) => (
                        <Link
                            key={`${n.type}-${n.id}-${i}`}
                            href={n.type === 'follow' ? `/network/profile/${n.userId}` : '/network/feed'}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors"
                        >
                            <div className="relative flex-shrink-0">
                                <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-[#2A2A2A] overflow-hidden">
                                    {n.avatar ? (
                                        <img src={n.avatar} alt={n.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#E8623A] to-[#F0994E] flex items-center justify-center text-white font-black text-lg">
                                            {n.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <div className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full ${getIconBg(n.type)} flex items-center justify-center border-2 border-white dark:border-black`}>
                                    {getIcon(n.type)}
                                </div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-900 dark:text-white">
                                    <span className="font-bold">{n.name}</span>
                                    {n.username && <span className="text-gray-400 ml-1 text-xs">@{n.username}</span>}
                                    {' '}<span className="text-gray-600 dark:text-gray-300">{n.message}</span>
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5 font-medium">{timeAgo(n.createdAt)}</p>
                            </div>

                            {n.type === 'follow' && (
                                <span className="flex-shrink-0 px-3 py-1.5 bg-gradient-to-r from-[#E8623A] to-[#F0994E] text-white text-xs font-bold rounded-lg">
                                    View
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white dark:bg-[#0A0A0A] pb-24">
            <div className="sticky top-0 z-30 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md border-b border-gray-100 dark:border-[#262626]">
                <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
                    <Link href="/network/feed" className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-xl transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-white" />
                    </Link>
                    <h1 className="text-lg font-black text-gray-900 dark:text-white">Notifications</h1>
                </div>
            </div>

            <div className="max-w-lg mx-auto pt-4">
                {loading ? (
                    <NotifSkeleton />
                ) : !userId ? (
                    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                            <Bell className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Log in to see notifications</h3>
                        <Link href="/network/join" className="mt-4 px-5 py-2.5 bg-[#E8623A] text-white font-bold text-sm rounded-xl">
                            Join ZenZa
                        </Link>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                        <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1A1A1A] flex items-center justify-center mb-4">
                            <Bell className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No Notifications Yet</h3>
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
