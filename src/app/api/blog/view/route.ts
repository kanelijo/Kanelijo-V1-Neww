import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}))
        const { slug, sessionId, scrollDepth = 0, timeSpentSeconds = 0, referrer = '' } = body

        if (!slug || typeof slug !== 'string') {
            return NextResponse.json({ error: 'Missing slug' }, { status: 400 })
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        if (!supabaseUrl || !serviceRoleKey) {
            return NextResponse.json({ success: true, message: 'Analytics skipped (no db config)' })
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey)

        // 1. Increment view count on blog post
        const { error: rpcError } = await supabase.rpc('increment_blog_view', { post_slug: slug })
        
        // If RPC is missing, fallback to direct update
        if (rpcError) {
            const { data: blog } = await supabase
                .from('blogs')
                .select('views_count')
                .eq('slug', slug)
                .single()

            if (blog) {
                await supabase
                    .from('blogs')
                    .update({ views_count: (blog.views_count || 0) + 1 })
                    .eq('slug', slug)
            }
        }

        // 2. Log deep visitor analytics to blog_views
        const userAgent = req.headers.get('user-agent') || ''
        const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || ''

        try {
            await supabase
                .from('blog_views')
                .insert({
                    blog_slug: slug,
                    visitor_session_id: sessionId || null,
                    scroll_depth: Math.min(100, Math.max(0, Number(scrollDepth))),
                    time_spent_seconds: Math.max(0, Number(timeSpentSeconds)),
                    referrer: referrer ? String(referrer).substring(0, 500) : null,
                    user_agent: userAgent ? userAgent.substring(0, 250) : null,
                })
        } catch {
            // Non-blocking if table not yet created
        }

        return NextResponse.json({ success: true })
    } catch (err: any) {
        console.error('Failed to log blog view telemetry:', err?.message)
        return NextResponse.json({ success: false, error: err?.message }, { status: 500 })
    }
}
