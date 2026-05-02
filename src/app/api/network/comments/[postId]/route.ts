import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Uses service role key to bypass RLS — no auth needed to read comments
const supabaseAdmin = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
    request: NextRequest,
    { params }: { params: { postId: string } }
) {
    try {
        // Step 1: fetch comments (no join — FK doesn't exist in schema cache)
        const { data: comments, error } = await supabaseAdmin
            .from('zenza_post_comments')
            .select('id, content, post_id, user_id, parent_comment_id, created_at')
            .eq('post_id', params.postId)
            .order('created_at', { ascending: true })
            .limit(100)

        if (error) {
            console.error('Comments fetch error:', error.message)
            return NextResponse.json({ comments: [] })
        }

        if (!comments || comments.length === 0) {
            return NextResponse.json({ comments: [] })
        }

        // Step 2: fetch author profiles separately
        const userIds = [...new Set(comments.map(c => c.user_id))]
        const { data: profiles } = await supabaseAdmin
            .from('network_profiles')
            .select('user_id, full_name, avatar_url, username')
            .in('user_id', userIds)

        const profileMap: Record<string, any> = {}
        for (const p of profiles || []) {
            profileMap[p.user_id] = p
        }

        // Step 3: merge
        const enriched = comments.map(c => ({
            ...c,
            author: profileMap[c.user_id] || { full_name: 'User', avatar_url: null, username: '' }
        }))

        return NextResponse.json({ comments: enriched })
    } catch (e: any) {
        console.error('Comment API error:', e.message)
        return NextResponse.json({ comments: [] })
    }
}
