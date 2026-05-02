'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addStory(imageUrl: string, caption?: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Unauthorized' }

    // Explicitly set expires_at = 24h from now (don't rely on DB default)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    const { error } = await supabase.from('zenza_stories').insert({
        user_id: user.id,
        image_url: imageUrl,
        caption: caption || null,
        expires_at: expiresAt,
    })
    if (error) return { success: false, error: error.message }
    revalidatePath('/network/feed')
    return { success: true }
}

export async function getActiveStories(followingIds: string[]) {
    const supabase = createClient()
    const { data } = await supabase
        .from('zenza_stories')
        .select('*, author:network_profiles!zenza_stories_user_id_fkey(full_name, avatar_url, username, user_id)')
        .in('user_id', followingIds)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
    
    // Group by user
    const grouped: Record<string, { user: any; stories: any[] }> = {}
    for (const story of data || []) {
        const author = story.author?.[0] || story.author
        const uid = story.user_id
        if (!grouped[uid]) grouped[uid] = { user: author, stories: [] }
        grouped[uid].stories.push(story)
    }
    return Object.values(grouped)
}

export async function deleteStory(storyId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false }
    await supabase.from('zenza_stories').delete().eq('id', storyId).eq('user_id', user.id)
    revalidatePath('/network/feed')
    return { success: true }
}
