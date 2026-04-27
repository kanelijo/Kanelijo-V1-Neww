import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { ChevronLeft, Pencil, Share2, Grid3X3, Folder, Info, Instagram, Youtube, Globe, Phone, ExternalLink, MessageSquare, MoreHorizontal } from 'lucide-react'
import { getConnectionCounts } from '@/app/network/connection-actions'
import DeleteProfileButton from '@/components/network/DeleteProfileButton'
import ProfileClient from './ProfileClient'
import { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
    const supabase = createClient()
    const { data: profile } = await supabase.from('network_profiles').select('full_name, role_category, bio').eq('user_id', params.id).single()
    return {
        title: profile ? `${profile.full_name} (@${profile.role_category?.split(' — ')[0]}) | ZenZa` : 'Profile | ZenZa',
        description: profile?.bio || 'ZenZa builder profile',
    }
}

export default async function ProfilePage({ params }: { params: { id: string } }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: profile } = await supabase.from('network_profiles').select('*').eq('user_id', params.id).single()

    if (!profile) return (
        <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0A0A] flex items-center justify-center">
            <div className="text-center">
                <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Profile Not Found</h1>
                <Link href="/network/discover" className="text-[#E8623A] font-bold">Back to Discover</Link>
            </div>
        </div>
    )

    const isOwner = user?.id === profile.user_id
    const { followers, following } = await getConnectionCounts(profile.user_id)

    // Get post count
    const { count: postCount } = await supabase.from('zenza_posts').select('*', { count: 'exact', head: true }).eq('user_id', profile.user_id)

    // Get posts for grid
    const { data: posts } = await supabase.from('zenza_posts').select('id, images, content, created_at').eq('user_id', profile.user_id).order('created_at', { ascending: false }).limit(30)

    // Fetch followers details
    const { data: followersData } = await supabase.from('zenza_connections').select('follower_id').eq('following_id', profile.user_id)
    const followerIds = followersData?.map(f => f.follower_id) || []
    const { data: followersList } = followerIds.length > 0 ? await supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category').in('user_id', followerIds) : { data: [] }

    // Fetch following details
    const { data: followingData } = await supabase.from('zenza_connections').select('following_id').eq('follower_id', profile.user_id)
    const followingIds = followingData?.map(f => f.following_id) || []
    const { data: followingList } = followingIds.length > 0 ? await supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category').in('user_id', followingIds) : { data: [] }

    return (
        <ProfileClient
            profile={profile}
            isOwner={isOwner}
            currentUserId={user?.id}
            followers={followers}
            following={following}
            postCount={postCount || 0}
            posts={posts || []}
            followersList={followersList || []}
            followingList={followingList || []}
        />
    )
}
