'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { getFeedPosts } from './actions'
import { getSuggestedProfiles } from '@/app/network/connection-actions'
import CreatePostBox from '@/components/network/CreatePostBox'
import PostCard from '@/components/network/PostCard'
import ProfileSheet from '@/components/network/ProfileSheet'
import ShareModal from '@/components/network/ShareModal'
import StoriesBar from '@/components/network/StoriesBar'
import ZenZaBottomNav from '@/components/network/ZenZaBottomNav'
import ConnectButton from '@/components/network/ConnectButton'
import { Loader2, Users, Search } from 'lucide-react'
import Link from 'next/link'

export default function FeedPage() {
    const [posts, setPosts] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [currentUser, setCurrentUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [suggested, setSuggested] = useState<any[]>([])
    const [sheetProfile, setSheetProfile] = useState<any>(null)
    const [sharePostId, setSharePostId] = useState<string | null>(null)
    const [updateShareCountFn, setUpdateShareCountFn] = useState<any>(null)
    const supabase = createClient()

    const loadData = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { setIsLoading(false); return }
        setCurrentUser(user)

        const { data: prof } = await supabase.from('network_profiles').select('*').eq('user_id', user.id).single()
        setProfile(prof)

        const [feedPosts, suggestedProfiles] = await Promise.all([
            getFeedPosts(user.id),
            getSuggestedProfiles(6),
        ])
        setPosts(feedPosts)
        setSuggested(suggestedProfiles)
        setIsLoading(false)
    }

    useEffect(() => { loadData() }, [])

    if (isLoading) return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] flex items-center justify-center pb-20">
            <Loader2 className="w-8 h-8 text-[#E8623A] animate-spin" />
        </div>
    )

    return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] pb-20">
            {/* Top Bar */}
            <div className="sticky top-0 z-40 bg-white/80 dark:bg-[#1A1A1A]/80 backdrop-blur-xl border-b border-gray-100 dark:border-[#363636]">
                <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
                    <h1 className="text-xl font-black bg-gradient-to-r from-[#E8623A] to-[#F0994E] bg-clip-text text-transparent">ZenZa</h1>
                    <Link href="/network/notifications" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
                    </Link>
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
                {/* Stories Bar */}
                {currentUser && <StoriesBar currentUserId={currentUser.id} />}

                {/* Create Post */}
                {profile && (
                    <CreatePostBox currentUser={{ id: currentUser.id, full_name: profile.full_name, avatar_url: profile.avatar_url }} onPostCreated={loadData} />
                )}

                {/* Feed */}
                {posts.length > 0 ? (
                    <div className="space-y-4">
                        {posts.map(post => (
                            <PostCard key={post.id} post={post} currentUserId={currentUser?.id} onAvatarClick={setSheetProfile} onShare={(id, updateFn) => { setSharePostId(id); setUpdateShareCountFn(() => updateFn); }} />
                        ))}
                    </div>
                ) : (
                    /* Empty state with suggestions */
                    <div className="bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-[#363636] rounded-2xl p-8 text-center">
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
                                            {currentUser && <ConnectButton targetUserId={p.user_id} currentUserId={currentUser.id} size="sm" />}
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

            {/* Profile Sheet */}
            <ProfileSheet isOpen={!!sheetProfile} onClose={() => setSheetProfile(null)} profile={sheetProfile} currentUserId={currentUser?.id} />

            {/* Share Modal */}
            <ShareModal isOpen={!!sharePostId} onClose={() => setSharePostId(null)} shareType="post" shareId={sharePostId || ''} currentUserId={currentUser?.id} onShareComplete={() => updateShareCountFn?.((prev: number) => prev + 1)} />

            <ZenZaBottomNav />
        </div>
    )
}
