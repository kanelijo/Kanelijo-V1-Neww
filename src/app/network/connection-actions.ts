'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export type ConnectionState = 'none' | 'following' | 'follower' | 'mutual'

export async function connectUser(targetId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }
    if (user.id === targetId) return { success: false, error: 'Cannot connect to yourself' }

    const { error } = await supabase.from('zenza_connections').insert({
        follower_id: user.id,
        following_id: targetId,
    })
    if (error) {
        if (error.code === '23505') return { success: true } // Already exists
        return { success: false, error: error.message }
    }
    revalidatePath('/network')
    return { success: true }
}

export async function disconnectUser(targetId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    const { error } = await supabase.from('zenza_connections')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', targetId)

    if (error) return { success: false, error: error.message }
    revalidatePath('/network')
    return { success: true }
}

export async function getConnectionState(targetId: string): Promise<ConnectionState> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return 'none'

    const [{ data: iFollow }, { data: theyFollow }] = await Promise.all([
        supabase.from('zenza_connections').select('id').eq('follower_id', user.id).eq('following_id', targetId).single(),
        supabase.from('zenza_connections').select('id').eq('follower_id', targetId).eq('following_id', user.id).single(),
    ])

    if (iFollow && theyFollow) return 'mutual'
    if (iFollow) return 'following'
    if (theyFollow) return 'follower'
    return 'none'
}

export async function getConnectionCounts(userId: string) {
    const supabase = createClient()
    const [{ count: followers }, { count: following }] = await Promise.all([
        supabase.from('zenza_connections').select('*', { count: 'exact', head: true }).eq('following_id', userId),
        supabase.from('zenza_connections').select('*', { count: 'exact', head: true }).eq('follower_id', userId),
    ])
    return { followers: followers || 0, following: following || 0 }
}

export async function getFollowingIds(userId: string): Promise<string[]> {
    const supabase = createClient()
    const { data } = await supabase.from('zenza_connections').select('following_id').eq('follower_id', userId)
    return data?.map(d => d.following_id) || []
}

export async function getSuggestedProfiles(limit = 6) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    let query = supabase.from('network_profiles').select('*').eq('is_active', true).limit(limit)
    
    if (user) {
        const followingIds = await getFollowingIds(user.id)
        const excludeIds = [user.id, ...followingIds]
        query = query.not('user_id', 'in', `(${excludeIds.join(',')})`)
    }
    
    const { data } = await query.order('created_at', { ascending: false })
    return data || []
}
