'use server'

import { createClient } from '@/utils/supabase/server'

export async function getNotifications(userId: string) {
    const supabase = createClient()

    // 1. New connection requests (people who followed me)
    const { data: newFollowers } = await supabase
        .from('zenza_connections')
        .select('id, follower_id, created_at, follower:network_profiles!zenza_connections_follower_id_fkey(full_name, avatar_url, username, role_category)')
        .eq('following_id', userId)
        .order('created_at', { ascending: false })
        .limit(30)

    // 2. Post likes on my posts
    const { data: myPosts } = await supabase
        .from('zenza_posts')
        .select('id')
        .eq('user_id', userId)

    const myPostIds = myPosts?.map(p => p.id) || []

    let recentLikes: any[] = []
    if (myPostIds.length > 0) {
        const { data } = await supabase
            .from('zenza_post_likes')
            .select('id, post_id, user_id, created_at, liker:network_profiles!zenza_post_likes_user_id_fkey(full_name, avatar_url, username)')
            .in('post_id', myPostIds)
            .neq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(20)
        recentLikes = data || []
    }

    // 3. Comments on my posts
    let recentComments: any[] = []
    if (myPostIds.length > 0) {
        const { data } = await supabase
            .from('zenza_post_comments')
            .select('id, post_id, user_id, content, created_at, commenter:network_profiles!zenza_post_comments_user_id_fkey(full_name, avatar_url, username)')
            .in('post_id', myPostIds)
            .neq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(20)
        recentComments = data || []
    }

    // Merge and sort all notifications by date
    const notifications: any[] = []

    for (const f of (newFollowers || [])) {
        notifications.push({
            type: 'follow',
            id: f.id,
            userId: f.follower_id,
            name: f.follower?.full_name || 'Someone',
            avatar: f.follower?.avatar_url,
            username: f.follower?.username,
            role: f.follower?.role_category,
            message: 'started following you',
            createdAt: f.created_at,
        })
    }

    for (const l of recentLikes) {
        notifications.push({
            type: 'like',
            id: l.id,
            userId: l.user_id,
            postId: l.post_id,
            name: l.liker?.full_name || 'Someone',
            avatar: l.liker?.avatar_url,
            username: l.liker?.username,
            message: 'liked your post',
            createdAt: l.created_at,
        })
    }

    for (const c of recentComments) {
        notifications.push({
            type: 'comment',
            id: c.id,
            userId: c.user_id,
            postId: c.post_id,
            name: c.commenter?.full_name || 'Someone',
            avatar: c.commenter?.avatar_url,
            username: c.commenter?.username,
            message: `commented: "${c.content?.substring(0, 50)}${c.content?.length > 50 ? '...' : ''}"`,
            createdAt: c.created_at,
        })
    }

    // Sort newest first
    notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return notifications.slice(0, 50)
}
