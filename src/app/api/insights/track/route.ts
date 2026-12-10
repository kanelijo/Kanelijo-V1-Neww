import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'
import {
    classifyTrafficSource,
    encodeFallbackMeta,
    extractGeoFromHeaders,
    parseUserAgent,
    VISIT_SLUG_PREFIX,
} from '@/lib/insights-parser'

export const dynamic = 'force-dynamic'

function sanitizeStr(v: unknown, maxLen: number): string | null {
    if (typeof v !== 'string') return null
    const trimmed = v.trim()
    return trimmed ? trimmed.slice(0, maxLen) : null
}

function isMissingTableError(error: any): boolean {
    if (!error) return false
    const code = String(error.code || '')
    const msg = String(error.message || '')
    return (
        code === 'PGRST205' ||
        code === '42P01' ||
        msg.includes('Could not find the table') ||
        msg.includes('does not exist')
    )
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ ok: false, ignored: true }, { status: 200 })
        }

        const path = sanitizeStr(body.path, 300) || '/'
        // Skip internal administrative dashboards & API endpoints
        if (
            path.startsWith('/admin') ||
            path.startsWith('/dev') ||
            path.startsWith('/api')
        ) {
            return NextResponse.json({ ok: true, skipped: 'internal-route' })
        }

        const visitorId = sanitizeStr(body.visitorId, 120) || 'anon'
        const sessionId = sanitizeStr(body.sessionId, 120) || visitorId
        const rawReferrer = sanitizeStr(body.referrer, 500) || sanitizeStr(req.headers.get('referer'), 500)
        const utmSource = sanitizeStr(body.utmSource, 120)
        const utmMedium = sanitizeStr(body.utmMedium, 120)
        const utmCampaign = sanitizeStr(body.utmCampaign, 120)
        const isInternalHop = Boolean(body.isInternalHop)
        const screenWidth =
            typeof body.screenWidth === 'number' && Number.isFinite(body.screenWidth)
                ? Math.min(10000, Math.max(100, Math.round(body.screenWidth)))
                : null

        const userAgent = req.headers.get('user-agent') || ''
        const ua = parseUserAgent(userAgent)
        if (ua.isBot) {
            return NextResponse.json({ ok: true, skipped: 'bot' })
        }

        const headerGeo = extractGeoFromHeaders(req.headers)
        const clientCity = sanitizeStr(body.clientCity, 100)
        const city = headerGeo.city || clientCity

        const { sourceChannel, referrerHost } = classifyTrafficSource({
            referrerUrl: rawReferrer,
            utmSource,
            isInternalHop,
        })

        const admin = createAdminClient()

        // 1. Try dedicated website_visits table first
        const { error: visitErr } = await admin.from('website_visits').insert({
            path,
            visitor_id: visitorId,
            session_id: sessionId,
            referrer: rawReferrer,
            referrer_host: referrerHost,
            source_channel: sourceChannel,
            utm_source: utmSource,
            utm_medium: utmMedium,
            utm_campaign: utmCampaign,
            city,
            region: headerGeo.region,
            country: headerGeo.country,
            device_type: ua.deviceType,
            browser: ua.browser,
            os: ua.os,
            screen_width: screenWidth,
            is_bot: false,
        })

        if (!visitErr) {
            return NextResponse.json({ ok: true, store: 'website_visits' })
        }

        // 2. Graceful zero-downtime fallback into existing blog_views table if website_visits SQL hasn't been applied yet
        if (isMissingTableError(visitErr)) {
            const fallbackPayload = encodeFallbackMeta({
                kind: 'visit',
                channel: sourceChannel,
                host: referrerHost,
                rawReferrer,
                utmSource,
                utmMedium,
                utmCampaign,
                region: headerGeo.region,
                country: headerGeo.country,
                device: ua.deviceType,
                browser: ua.browser,
                os: ua.os,
                width: screenWidth,
            })

            await admin.from('blog_views').insert({
                blog_slug: `${VISIT_SLUG_PREFIX}${path}`.slice(0, 280),
                visitor_session_id: `${visitorId}|${sessionId}`.slice(0, 240),
                scroll_depth: 0,
                time_spent_seconds: 0,
                referrer: fallbackPayload,
                user_agent: userAgent.slice(0, 500),
                city,
            })

            return NextResponse.json({ ok: true, store: 'blog_views_fallback' })
        }

        console.warn('[insights/track] insert warning:', visitErr.message)
        return NextResponse.json({ ok: false }, { status: 200 })
    } catch (error: any) {
        console.warn('[insights/track] exception:', error?.message || error)
        return NextResponse.json({ ok: false }, { status: 200 })
    }
}
