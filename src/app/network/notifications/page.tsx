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
            {[...Array(6)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 py-3">
                    <div className="w-11 h-11 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${60 + i * 7}%` }} />
                        <div className="h-2.5 bg-gray-100 rounded animate-pulse w-1/4" />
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
                if (!user) { setLoading(false); return }
                setUserId(user.id)

                const notifs: any[] = []

                // ── 1. Follows (people who followed me) ──────────────────────
                const { data: follows } = await supabase
                    .from('zenza_connections')
                    .select('id, follower_id, created_at')
                    .eq('following_id', user.id)
                    .order('created_at', { ascending: false })
                    .limit(30)

                // ── 2. My posts ───────────────────────────────────────────────
                const { data: myPosts } = await supabase
                    .from('zenza_posts')
                    .select('id')
                    .eq('user_id', user.id)

                const myPostIds = myPosts?.map(p => p.id) || []

                // ── 3. Likes on my posts ──────────────────────────────────────
                let likes: any[] = []
                let comments: any[] = []
                if (myPostIds.length > 0) {
                    const [lr, cr] = await Promise.all([
                        supabase.from('zenza_post_likes').select('id, post_id, user_id, created_at').in('post_id', myPostIds).neq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
                        supabase.from('zenza_post_comments').select('id, post_id, user_id, content, created_at').in('post_id', myPostIds).neq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
                    ])
                    likes = lr.data || []
                    comments = cr.data || []
                }

                // ── 4. Batch-fetch all profiles at once ───────────────────────
                const allUserIds = [...new Set([
                    ...(follows || []).map(f => f.follower_id),
                    ...likes.map(l => l.user_id),
                    ...comments.map(c => c.user_id),
                ])]

                let profileMap: Record<string, any> = {}
                if (allUserIds.length > 0) {
                    const { data: profiles } = await supabase
                        .from('network_profiles')
                        .select('user_id, full_name, avatar_url, username')
                        .in('user_id', allUserIds)
                    for (const p of profiles || []) profileMap[p.user_id] = p
                }

                // ── 5. Build notification objects ─────────────────────────────
                for (const f of follows || []) {
                    const p = profileMap[f.follower_id] || {}
                    notifs.push({ type: 'follow', id: f.id, userId: f.follower_id, name: p.full_name || 'Someone', avatar: p.avatar_url, username: p.username, message: 'started following you', createdAt: f.created_at })
                }
                for (const l of likes) {
                    const p = profileMap[l.user_id] || {}
                    notifs.push({ type: 'like', id: l.id, userId: l.user_id, postId: l.post_id, name: p.full_name || 'Someone', avatar: p.avatar_url, username: p.username, message: 'liked your post', createdAt: l.created_at })
                }
                for (const c of comments) {
                    const p = profileMap[c.user_id] || {}
                    notifs.push({ type: 'comment', id: c.id, userId: c.user_id, postId: c.post_id, name: p.full_name || 'Someone', avatar: p.avatar_url, username: p.username, message: `commented: "${c.content?.substring(0, 40)}${(c.content?.length || 0) > 40 ? '...' : ''}"`, createdAt: c.created_at })
                }

                notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                setNotifications(notifs.slice(0, 60))
            } catch (err) {
                console.error('Notifications error:', err)
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const getIcon = (type: string) => {
        if (type === 'follow') return <UserPlus className="w-3.5 h-3.5 text-white" />
        if (type === 'like') return <Heart className="w-3.5 h-3.5 text-white fill-white" />
        if (type === 'comment') return <MessageCircle className="w-3.5 h-3.5 text-white" />
        return <Bell className="w-3.5 h-3.5 text-white" />
    }

    const getIconBg = (type: string) => {
        if (type === 'follow') return 'bg-blue-500'
        if (type === 'like') return 'bg-[#E8623A]'
        if (type === 'comment') return 'bg-green-500'
        return 'bg-gray-400'
    }

    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 7)
    const today = notifications.filter(n => new Date(n.createdAt) >= todayStart)
    const thisWeek = notifications.filter(n => new Date(n.createdAt) >= weekStart && new Date(n.createdAt) < todayStart)
    const earlier = notifications.filter(n => new Date(n.createdAt) < weekStart)

    const renderGroup = (title: string, items: any[]) => {
        if (!items.length) return null
        return (
            <div className="mb-5">
                <p className="text-[11px] font-black uppercase tracking-widest text-gray-400 px-4 mb-2">{title}</p>
                {items.map((n, i) => (
                    <Link key={`${n.type}-${n.id}-${i}`} href={n.type === 'follow' ? `/network/profile/${n.userId}` : '/network/feed'} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#111] transition-colors">
                        <div className="relative flex-shrink-0">
                            <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-[#2A2A2A] overflow-hidden">
                                {n.avatar
                                    ? <img src={n.avatar} alt={n.name} className="w-full h-full object-cover" />
                                    : <div className="w-full h-full bg-gradient-to-br from-[#E8623A] to-[#F0994E] flex items-center justify-center text-white font-black text-base">{n.name?.charAt(0)?.toUpperCase()}</div>
                                }
                            </div>
                            <div className={`absolute -bottom-0.5 -right-0.5 w-[18px] h-[18px] rounded-full ${getIconBg(n.type)} flex items-center justify-center border-2 border-white dark:border-black`}>
                                {getIcon(n.type)}
                            </div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900 dark:text-white leading-snug">
                                <span className="font-bold">{n.name}</span>
                                {n.username && <span className="text-gray-400 text-xs ml-1">@{n.username}</span>}
                                {' '}<span className="text-gray-600 dark:text-gray-300">{n.message}</span>
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">{timeAgo(n.createdAt)}</p>
                        </div>
                        {n.type === 'follow' && (
                            <span className="flex-shrink-0 px-3 py-1.5 bg-[#E8623A] text-white text-xs font-bold rounded-xl">View</span>
                        )}
                    </Link>
                ))}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white dark:bg-[#0A0A0A] pb-24">
            <div className="sticky top-0 z-30 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md border-b border-gray-100 dark:border-[#262626]">
                <div className="max-w-lg mx-auto flex items-center gap-3 px-4 h-14">
                    <Link href="/network/feed" className="p-2 -ml-2 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] rounded-xl transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-white" />
                    </Link>
                    <h1 className="text-lg font-black text-gray-900 dark:text-white">Notifications</h1>
                </div>
            </div>

            <div className="max-w-lg mx-auto pt-4">
                {loading ? <NotifSkeleton />
                    : !userId ? (
                        <div className="flex flex-col items-center py-20 px-6 text-center">
                            <Bell className="w-12 h-12 text-gray-200 mb-4" />
                            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Log in to see notifications</h3>
                            <Link href="/network/join" className="mt-3 px-5 py-2.5 bg-[#E8623A] text-white font-bold text-sm rounded-xl">Join ZenZa</Link>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center py-20 px-6 text-center">
                            <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-[#1A1A1A] flex items-center justify-center mb-4">
                                <Bell className="w-10 h-10 text-gray-300" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No Notifications Yet</h3>
                            <p className="text-sm text-gray-500">When people follow you, like or comment on your posts, you'll see it here.</p>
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
