'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getZenZaStats() {
    const supabase = createClient()

    const { count: totalProfiles } = await supabase.from('network_profiles').select('*', { count: 'exact', head: true })
    const { count: totalPosts } = await supabase.from('zenza_posts').select('*', { count: 'exact', head: true })
    const { count: totalConnections } = await supabase.from('zenza_connections').select('*', { count: 'exact', head: true })
    const { count: totalStories } = await supabase.from('zenza_stories').select('*', { count: 'exact', head: true })
    const { count: totalMessages } = await supabase.from('network_messages').select('*', { count: 'exact', head: true })

    // Recent profiles (last 7 days)
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)
    const { count: newProfiles } = await supabase.from('network_profiles').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo.toISOString())
    const { count: newPosts } = await supabase.from('zenza_posts').select('*', { count: 'exact', head: true }).gte('created_at', weekAgo.toISOString())

    return {
        totalProfiles: totalProfiles || 0,
        totalPosts: totalPosts || 0,
        totalConnections: totalConnections || 0,
        totalStories: totalStories || 0,
        totalMessages: totalMessages || 0,
        newProfiles: newProfiles || 0,
        newPosts: newPosts || 0,
    }
}

export async function getReportedContent() {
    const supabase = createClient()

    // Get all posts for moderation (latest 50)
    const { data: recentPosts } = await supabase
        .from('zenza_posts')
        .select('id, content, images, created_at, user_id, likes_count, comments_count')
        .order('created_at', { ascending: false })
        .limit(50)
        
    const authorIds = [...new Set(recentPosts?.map(p => p.user_id) || [])]
    const { data: profiles } = authorIds.length > 0
        ? await supabase.from('network_profiles').select('user_id, full_name, avatar_url, username').in('user_id', authorIds)
        : { data: [] }
        
    const profileMap = (profiles || []).reduce((acc: any, p: any) => {
        acc[p.user_id] = p
        return acc
    }, {})
    
    const formattedPosts = recentPosts?.map(p => ({
        ...p,
        author: profileMap[p.user_id] || null
    }))

    return formattedPosts || []
}

export async function getRecentProfiles() {
    const supabase = createClient()

    const { data: profiles } = await supabase
        .from('network_profiles')
        .select('user_id, full_name, avatar_url, username, role_category, sub_role, gender, bio, created_at')
        .order('created_at', { ascending: false })
        .limit(30)

    return profiles || []
}

export async function adminDeletePost(postId: string) {
    const supabase = createClient()

    // Delete comments first
    await supabase.from('zenza_post_comments').delete().eq('post_id', postId)
    // Delete likes
    await supabase.from('zenza_post_likes').delete().eq('post_id', postId)
    // Delete the post
    const { error } = await supabase.from('zenza_posts').delete().eq('id', postId)

    if (error) return { success: false, error: error.message }
    revalidatePath('/dashboard')
    return { success: true }
}

export async function adminDeleteProfile(userId: string) {
    const supabase = createClient()

    // Delete connections
    await supabase.from('zenza_connections').delete().or(`follower_id.eq.${userId},following_id.eq.${userId}`)
    // Delete their posts' comments and likes
    const { data: userPosts } = await supabase.from('zenza_posts').select('id').eq('user_id', userId)
    if (userPosts) {
        for (const post of userPosts) {
            await supabase.from('zenza_post_comments').delete().eq('post_id', post.id)
            await supabase.from('zenza_post_likes').delete().eq('post_id', post.id)
        }
    }
    // Delete their posts
    await supabase.from('zenza_posts').delete().eq('user_id', userId)
    // Delete their stories
    await supabase.from('zenza_stories').delete().eq('user_id', userId)
    // Delete the profile
    const { error } = await supabase.from('network_profiles').delete().eq('user_id', userId)

    if (error) return { success: false, error: error.message }
    revalidatePath('/dashboard')
    return { success: true }
}
