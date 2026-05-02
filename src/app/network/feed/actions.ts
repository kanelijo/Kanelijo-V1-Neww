'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPost(content: string, images: string[] = [], linkUrl?: string, linkTitle?: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('zenza_posts').insert({
        user_id: user.id, content, images, link_url: linkUrl || null, link_title: linkTitle || null,
    })
    if (error) return { success: false, error: error.message }
    revalidatePath('/network/feed')
    return { success: true }
}

export async function toggleLike(postId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { data: existing } = await supabase
        .from('zenza_post_likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .maybeSingle()

    if (existing) {
        // Unlike
        await supabase.from('zenza_post_likes').delete().eq('id', existing.id)
    } else {
        // Like
        await supabase.from('zenza_post_likes').insert({ post_id: postId, user_id: user.id })
    }

    // Recount and update — reliable fallback, no RPCs needed
    const { count } = await supabase
        .from('zenza_post_likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId)

    await supabase.from('zenza_posts').update({ likes_count: count ?? 0 }).eq('id', postId)

    revalidatePath('/network/feed')
    return { success: true, liked: !existing }
}

export async function deletePost(postId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('zenza_posts').delete().eq('id', postId).eq('user_id', user.id)
    if (error) return { success: false, error: error.message }
    revalidatePath('/network/feed')
    return { success: true }
}

export async function addComment(postId: string, content: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('zenza_post_comments').insert({ post_id: postId, user_id: user.id, content })
    if (error) return { success: false, error: error.message }

    // Update count
    const { count } = await supabase.from('zenza_post_comments').select('*', { count: 'exact', head: true }).eq('post_id', postId)
    await supabase.from('zenza_posts').update({ comments_count: count || 0 }).eq('id', postId)

    revalidatePath('/network/feed')
    return { success: true }
}

export async function addReply(postId: string, parentCommentId: string, content: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('zenza_post_comments').insert({
        post_id: postId,
        user_id: user.id,
        content,
        parent_comment_id: parentCommentId,
    })
    if (error) return { success: false, error: error.message }
    revalidatePath('/network/feed')
    return { success: true }
}

export async function deleteComment(commentId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { data: comment } = await supabase.from('zenza_post_comments').select('post_id').eq('id', commentId).single()
    const { error } = await supabase.from('zenza_post_comments').delete().eq('id', commentId).eq('user_id', user.id)
    if (error) return { success: false, error: error.message }

    if (comment) {
        const { count } = await supabase.from('zenza_post_comments').select('*', { count: 'exact', head: true }).eq('post_id', comment.post_id)
        await supabase.from('zenza_posts').update({ comments_count: count || 0 }).eq('id', comment.post_id)
    }

    revalidatePath('/network/feed')
    return { success: true }
}

export async function incrementShare(postId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // Fallback manual increment since we might not have RPC for this
    const { data: post } = await supabase.from('zenza_posts').select('shares_count').eq('id', postId).single()
    const newCount = (post?.shares_count || 0) + 1
    const { error } = await supabase.from('zenza_posts').update({ shares_count: newCount }).eq('id', postId)
    
    if (error) return { success: false, error: error.message }
    revalidatePath('/network/feed')
    return { success: true, count: newCount }
}

export async function getFeedPosts(userId: string, page = 0, pageSize = 20) {
    const supabase = createClient()
    
    // Get IDs of people I follow
    const { data: connections } = await supabase.from('zenza_connections').select('following_id').eq('follower_id', userId)
    const followingIds = connections?.map(c => c.following_id) || []
    const feedUserIds = [userId, ...followingIds]

    const { data: posts } = await supabase.from('zenza_posts')
        .select('*')
        .in('user_id', feedUserIds)
        .order('created_at', { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1)

    // Manual join for authors since there is no direct foreign key
    const authorIds = [...new Set(posts?.map(p => p.user_id) || [])]
    const { data: profiles } = authorIds.length > 0 
        ? await supabase.from('network_profiles').select('user_id, full_name, avatar_url, role_category, username').in('user_id', authorIds)
        : { data: [] }
        
    const profileMap = (profiles || []).reduce((acc, p) => {
        acc[p.user_id] = p
        return acc
    }, {} as any)

    // Get my likes
    const postIds = posts?.map(p => p.id) || []
    const { data: myLikes } = postIds.length > 0
        ? await supabase.from('zenza_post_likes').select('post_id').eq('user_id', userId).in('post_id', postIds)
        : { data: [] }

    const likedPostIds = new Set(myLikes?.map(l => l.post_id) || [])

    return (posts || []).map(post => ({
        ...post,
        author: profileMap[post.user_id] || null,
        isLiked: likedPostIds.has(post.id),
    }))
}
