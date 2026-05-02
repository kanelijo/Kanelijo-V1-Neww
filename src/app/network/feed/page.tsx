'use client'

import { useEffect, useRef, useState } from 'react'
import { useZenZa } from '@/contexts/ZenZaContext'
import { createClient } from '@/utils/supabase/client'
import { getSuggestedProfiles } from '@/app/network/connection-actions'
import CreatePostBox from '@/components/network/CreatePostBox'
import PostCard from '@/components/network/PostCard'
import ShareModal from '@/components/network/ShareModal'
import StoriesBar from '@/components/network/StoriesBar'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'
import ConnectButton from '@/components/network/ConnectButton'
import { FeedSkeleton } from '@/components/network/Skeletons'
import { Users, Search, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export default function FeedPage() {
    const { user, profile, feedPosts, feedLoaded, isInitialized, hasMoreFeed, refreshFeed, loadMoreFeed, setFeedPosts, updatePostInFeed, removePostFromFeed, prependPostToFeed } = useZenZa()
    const [suggested, setSuggested] = useState<any[]>([])
    const [sharePostId, setSharePostId] = useState<string | null>(null)
    const [updateShareCountFn, setUpdateShareCountFn] = useState<any>(null)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const loadedRef = useRef(false)
    const sentinelRef = useRef<HTMLDivElement>(null)
    const supabase = createClient()

    // Fetch public posts for logged-out users (latest 20, no auth needed)
    const loadPublicFeed = async () => {
        try {
            const { data: posts } = await supabase
                .from('zenza_posts')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(20)

            if (!posts || posts.length === 0) { setFeedPosts([]); return }

            const authorIds = [...new Set(posts.map(p => p.user_id))]
            const { data: profiles } = await supabase
                .from('network_profiles')
                .select('user_id, full_name, avatar_url, role_category, username')
                .in('user_id', authorIds)

            const profileMap = (profiles || []).reduce((acc: any, p: any) => { acc[p.user_id] = p; return acc }, {})
            const enriched = posts.map(p => ({ ...p, author: profileMap[p.user_id] || null, isLiked: false }))
            setFeedPosts(enriched)
        } catch {}
    }

    // Load feed on mount — works for both logged-in and logged-out users
    useEffect(() => {
        if (!isInitialized || loadedRef.current) return
        loadedRef.current = true

        if (!feedLoaded) {
            if (user) {
                // Logged in: personalized feed
                refreshFeed()
                getSuggestedProfiles(6).then(setSuggested).catch(() => {})
            } else {
                // Logged out: load latest public posts
                loadPublicFeed()
            }
        } else if (user) {
            getSuggestedProfiles(6).then(setSuggested).catch(() => {})
        }
    }, [isInitialized, user, feedLoaded, refreshFeed])

    // Pull to refresh
    const handleRefresh = async () => {
        setIsRefreshing(true)
        await refreshFeed()
        setIsRefreshing(false)
    }

    const handlePostCreated = async () => {
        await refreshFeed()
    }

    // Infinite scroll observer
    useEffect(() => {
        if (!sentinelRef.current || !feedLoaded) return
        const observer = new IntersectionObserver(async ([entry]) => {
            if (entry.isIntersecting && hasMoreFeed && !isLoadingMore) {
                setIsLoadingMore(true)
                await loadMoreFeed()
                setIsLoadingMore(false)
            }
        }, { rootMargin: '200px' })
        observer.observe(sentinelRef.current)
        return () => observer.disconnect()
    }, [feedLoaded, hasMoreFeed, isLoadingMore, loadMoreFeed])

    // Show skeleton while initializing
    if (!isInitialized) return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#262626]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center">
                    <h1 className="text-xl font-black bg-gradient-to-r from-[#E8623A] to-[#F0994E] bg-clip-text text-transparent">ZenZa</h1>
                </div>
            </div>
            <div className="max-w-lg mx-auto px-4 pt-4">
                <FeedSkeleton />
            </div>
            <ZenZaBottomNav />
        </div>
    )

    // Show skeleton while feed is loading for the first time
    if (!feedLoaded) return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#262626]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center">
                    <h1 className="text-xl font-black bg-gradient-to-r from-[#E8623A] to-[#F0994E] bg-clip-text text-transparent">ZenZa</h1>
                </div>
            </div>
            <div className="max-w-lg mx-auto px-4 pt-4">
                <FeedSkeleton />
            </div>
            <ZenZaBottomNav />
        </div>
    )

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            {/* Top Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#262626]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
                    <h1 className="text-xl font-black bg-gradient-to-r from-[#E8623A] to-[#F0994E] bg-clip-text text-transparent">ZenZa</h1>
                    <div className="flex items-center gap-2">
                        <button onClick={handleRefresh} disabled={isRefreshing} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg disabled:opacity-50">
                            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </button>
                        <Link href="/network/notifications" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
                {/* Stories Bar */}
                {user && <StoriesBar currentUserId={user.id} />}

                {/* Create Post */}
                {profile && (
                    <CreatePostBox currentUser={{ id: user.id, full_name: profile.full_name, avatar_url: profile.avatar_url }} onPostCreated={handlePostCreated} />
                )}

                {/* Feed */}
                {feedPosts.length > 0 ? (
                    <div className="space-y-4">
                        {feedPosts.map(post => (
                            <PostCard
                                key={post.id}
                                post={post}
                                currentUserId={user?.id}
                                onShare={(id, updateFn) => { setSharePostId(id); setUpdateShareCountFn(() => updateFn); }}
                                onDelete={(id) => removePostFromFeed(id)}
                            />
                        ))}
                        {/* Infinite scroll sentinel */}
                        <div ref={sentinelRef} className="h-4" />
                        {isLoadingMore && (
                            <div className="flex justify-center py-4">
                                <div className="w-6 h-6 border-2 border-gray-300 border-t-[#E8623A] rounded-full animate-spin" />
                            </div>
                        )}
                        {!hasMoreFeed && feedPosts.length > 5 && (
                            <p className="text-center text-xs text-gray-400 py-4 font-medium">You're all caught up ✓</p>
                        )}
                    </div>
                ) : (
                    <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#262626] rounded-2xl p-8 text-center">
                        <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Users className="w-8 h-8 text-[#E8623A]" />
                        </div>
                        <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">Connect to see posts!</h3>
                        <p className="text-sm text-gray-500 mb-6">Follow people to see their posts in your feed.</p>

                        {suggested.length > 0 && (
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Suggested For You</p>
                                <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2">
                                    {suggested.map(p => (
                                        <div key={p.user_id} className="flex-shrink-0 w-36 bg-gray-50 dark:bg-[#262626] rounded-2xl p-4 text-center">
                                            <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-[#363636] overflow-hidden mx-auto mb-2">
                                                {p.avatar_url ? <img src={p.avatar_url} className="w-full h-full object-cover" alt="" /> : <div className="w-full h-full flex items-center justify-center text-lg font-black text-gray-300">{p.full_name?.charAt(0)}</div>}
                                            </div>
                                            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{p.full_name}</p>
                                            <p className="text-[10px] text-gray-400 truncate mb-2">{p.role_category?.split(' — ')[0]}</p>
                                            {user && <ConnectButton targetUserId={p.user_id} currentUserId={user.id} size="sm" />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <Link href="/network/discover" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-gray-900 text-white font-bold text-sm rounded-xl hover:bg-black transition-colors">
                            <Search className="w-4 h-4" /> Explore People
                        </Link>
                    </div>
                )}
            </div>

            {/* Share Modal */}
            <ShareModal isOpen={!!sharePostId} onClose={() => setSharePostId(null)} shareType="post" shareId={sharePostId || ''} currentUserId={user?.id} onShareComplete={() => updateShareCountFn?.((prev: number) => prev + 1)} />

            <ZenZaBottomNav />
        </div>
    )
}
