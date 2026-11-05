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

        // Log deep visitor analytics to blog_views (does not touch or modify blogs table)
        const userAgent = req.headers.get('user-agent') || ''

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
