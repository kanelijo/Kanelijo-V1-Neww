import { createClient as createServiceClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Uses service role key to bypass RLS and fetch comments for any post
const supabaseAdmin = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(
    request: NextRequest,
    { params }: { params: { postId: string } }
) {
    try {
        const { data, error } = await supabaseAdmin
            .from('zenza_post_comments')
            .select(`
                id, content, post_id, user_id, parent_comment_id, created_at,
                author:network_profiles!zenza_post_comments_user_id_fkey(full_name, avatar_url, username)
            `)
            .eq('post_id', params.postId)
            .order('created_at', { ascending: true })
            .limit(100)

        if (error) return NextResponse.json({ comments: [], error: error.message }, { status: 500 })
        return NextResponse.json({ comments: data || [] })
    } catch (e: any) {
        return NextResponse.json({ comments: [], error: e.message }, { status: 500 })
    }
}
