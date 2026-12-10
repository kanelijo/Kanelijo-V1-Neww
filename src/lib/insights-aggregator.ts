import { createAdminClient } from '@/utils/supabase/admin'
import {
    classifyTrafficSource,
    decodeFallbackMeta,
    parseUserAgent,
    toIstParts,
    VISIT_SLUG_PREFIX,
} from '@/lib/insights-parser'

export type InsightsRange = '24h' | '7d' | '30d' | 'all'

export interface NormalizedVisit {
    id: string
    path: string
    visitorId: string
    sessionId: string
    sourceChannel: string
    referrerHost: string | null
    rawReferrer: string | null
    utmSource: string | null
    utmCampaign: string | null
    city: string | null
    region: string | null
    country: string | null
    deviceType: string
    browser: string
    os: string
    isBot: boolean
    createdAt: string
}

export interface TimelineBucket {
    date: string
    label: string
    siteViews: number
    uniqueVisitors: number
    roomViews: number
    signups: number
    inquiries: number
}

export interface HourlyBucket {
    hour: number
    label: string
    siteViews: number
    roomViews: number
}

export interface WeekdayBucket {
    day: number
    label: string
    siteViews: number
    roomViews: number
}

export interface WebsiteInsightsData {
    range: InsightsRange
    generatedAt: string
    trackingMode: 'dedicated' | 'fallback_blog_views'
    summary: {
        sitePageViews: number
        uniqueVisitors: number
        newVisitors: number
        returningVisitors: number
        activeLast30m: number
        activeLast24h: number
        roomViewsInRange: number
        roomViewsAllTime: number
        blogReadsInRange: number
        signupsInRange: number
        inquiriesInRange: number
    }
    timeline: TimelineBucket[]
    hourlyDistribution: HourlyBucket[]
    weekdayDistribution: WeekdayBucket[]
    whereFrom: {
        channels: { name: string; count: number; share: number }[]
        referrers: { host: string; channel: string; count: number }[]
        campaigns: { source: string; campaign: string; count: number }[]
        cities: { city: string; region: string | null; country: string | null; count: number }[]
        roomAreas: { area: string; views: number; topRoom: string }[]
        topPages: { path: string; views: number; uniqueVisitors: number }[]
        devices: { label: string; count: number; share: number }[]
        os: { label: string; count: number }[]
        browsers: { label: string; count: number }[]
    }
    recentVisits: NormalizedVisit[]
    recentRoomViews: {
        id: string
        roomId: string
        roomTitle: string
        area: string
        createdAt: string
    }[]
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getSinceDate(range: InsightsRange): string | null {
    const now = Date.now()
    if (range === '24h') return new Date(now - 24 * 60 * 60 * 1000).toISOString()
    if (range === '7d') return new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString()
    if (range === '30d') return new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString()
    return null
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

async function fetchPaginated<T = any>(
    admin: ReturnType<typeof createAdminClient>,
    table: string,
    columns: string,
    sinceIso: string | null,
    maxRows = 12000
): Promise<{ rows: T[]; missing: boolean }> {
    const all: T[] = []
    const pageSize = 1000

    for (let offset = 0; offset < maxRows; offset += pageSize) {
        let query = admin
            .from(table)
            .select(columns)
            .order('created_at', { ascending: false })
            .range(offset, offset + pageSize - 1)

        if (sinceIso) {
            query = query.gte('created_at', sinceIso)
        }

        const { data, error } = await query
        if (error) {
            if (isMissingTableError(error)) {
                return { rows: [], missing: true }
            }
            console.warn(`[insights] query error on ${table}:`, error.message)
            break
        }

        const batch = (data as T[]) || []
        all.push(...batch)
        if (batch.length < pageSize) break
    }

    return { rows: all, missing: false }
}

function topSorted<T extends { count: number }>(items: T[], limit = 12): T[] {
    return items.sort((a, b) => b.count - a.count).slice(0, limit)
}

export async function buildWebsiteInsights(range: InsightsRange): Promise<WebsiteInsightsData> {
    const admin = createAdminClient()
    const sinceIso = getSinceDate(range)
    const nowMs = Date.now()
    const min30AgoMs = nowMs - 30 * 60 * 1000
    const hours24AgoMs = nowMs - 24 * 60 * 60 * 1000

    // Fetch all signals in parallel cleanly
    const [
        dedicatedRes,
        blogViewsRes,
        roomViewsRes,
        { count: roomViewsAllTime },
        roomsRes,
        profilesRes,
        inquiriesRes,
    ] = await Promise.all([
        fetchPaginated(admin, 'website_visits', '*', sinceIso, 15000),
        fetchPaginated(admin, 'blog_views', '*', sinceIso, 10000),
        fetchPaginated<{ id: string; room_id: string; created_at: string }>(
            admin,
            'room_views',
            'id, room_id, created_at',
            sinceIso,
            15000
        ),
        admin.from('room_views').select('id', { count: 'exact', head: true }),
        admin.from('rooms').select('id, title, landmark, address').limit(2000),
        fetchPaginated<{ id: string; role: string | null; created_at: string }>(
            admin,
            'profiles',
            'id, role, created_at',
            sinceIso,
            5000
        ),
        fetchPaginated<{ id: string; created_at: string }>(
            admin,
            'inquiries',
            'id, created_at',
            sinceIso,
            5000
        ),
    ])

    const hasDedicatedTable = !dedicatedRes.missing
    const visits: NormalizedVisit[] = []
    let blogReadsInRange = 0

    // 1. Dedicated website_visits rows (skip bots)
    for (const row of dedicatedRes.rows) {
        if (row.is_bot) continue
        visits.push({
            id: row.id,
            path: row.path || '/',
            visitorId: row.visitor_id || row.id,
            sessionId: row.session_id || row.id,
            sourceChannel: row.source_channel || 'Direct / Typed URL',
            referrerHost: row.referrer_host || null,
            rawReferrer: row.referrer || null,
            utmSource: row.utm_source || null,
            utmCampaign: row.utm_campaign || null,
            city: row.city || null,
            region: row.region || null,
            country: row.country || null,
            deviceType: row.device_type || 'Desktop',
            browser: row.browser || 'Unknown',
            os: row.os || 'Unknown',
            isBot: !!row.is_bot,
            createdAt: row.created_at,
        })
    }

    // 2. blog_views rows (both tagged fallback __visit__: site visits AND historical blog article reads)
    for (const row of blogViewsRes.rows) {
        const slug: string = row.blog_slug || ''
        if (slug.startsWith(VISIT_SLUG_PREFIX)) {
            const path = slug.slice(VISIT_SLUG_PREFIX.length) || '/'
            const meta = decodeFallbackMeta(row.referrer)
            const [visitorId, sessionId] = String(row.visitor_session_id || `${row.id}|${row.id}`).split('|')
            const uaParsed = parseUserAgent(row.user_agent)

            if (uaParsed.isBot) continue

            // Avoid double counting if dedicated table already took over cleanly, only merge fallback rows
            visits.push({
                id: row.id,
                path,
                visitorId: visitorId || row.id,
                sessionId: sessionId || visitorId || row.id,
                sourceChannel: meta?.channel || 'Direct / Typed URL',
                referrerHost: meta?.host || null,
                rawReferrer: meta?.rawReferrer || null,
                utmSource: meta?.utmSource || null,
                utmCampaign: meta?.utmCampaign || null,
                city: row.city || null,
                region: meta?.region || null,
                country: meta?.country || null,
                deviceType: meta?.device || uaParsed.deviceType,
                browser: meta?.browser || uaParsed.browser,
                os: meta?.os || uaParsed.os,
                isBot: false,
                createdAt: row.created_at,
            })
        } else if (row.scroll_depth === 0) {
            // Original BlogViewTracker initial arrival event
            blogReadsInRange += 1
            const uaParsed = parseUserAgent(row.user_agent)
            if (uaParsed.isBot) continue
            const classified = classifyTrafficSource({ referrerUrl: row.referrer })
            visits.push({
                id: row.id,
                path: `/blog/${slug}`,
                visitorId: row.visitor_session_id || row.id,
                sessionId: row.visitor_session_id || row.id,
                sourceChannel: classified.sourceChannel,
                referrerHost: classified.referrerHost,
                rawReferrer: row.referrer || null,
                utmSource: null,
                utmCampaign: null,
                city: row.city || null,
                region: null,
                country: null,
                deviceType: uaParsed.deviceType,
                browser: uaParsed.browser,
                os: uaParsed.os,
                isBot: false,
                createdAt: row.created_at,
            })
        }
    }

    // Sort newest first across merged site visits
    visits.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    // Build Room lookup map
    const roomMap = new Map<string, { title: string; area: string }>()
    for (const r of roomsRes.data || []) {
        const rawArea =
            r.landmark?.trim() ||
            (typeof r.address === 'string' ? r.address.split(',')[0]?.trim() : '') ||
            'Other Area'
        roomMap.set(r.id, {
            title: r.title || 'Room Listing',
            area: rawArea || 'Other Area',
        })
    }

    // ── Aggregations ──────────────────────────────────────────────────────────
    const visitorSet = new Set<string>()
    const active30mSet = new Set<string>()
    const active24hSet = new Set<string>()
    const sessionCounts = new Map<string, number>()

    // Track first-touch source per session so internal clicks don't distort acquisition channels
    const sessionSourceMap = new Map<string, { channel: string; host: string | null; utmSource: string | null; utmCampaign: string | null }>()

    const timelineMap = new Map<
        string,
        { siteViews: number; visitorIds: Set<string>; roomViews: number; signups: number; inquiries: number }
    >()
    const hourlyMap = Array.from({ length: 24 }, (_, h) => ({
        hour: h,
        label: `${String(h).padStart(2, '0')}:00`,
        siteViews: 0,
        roomViews: 0,
    }))
    const weekdayMap = WEEKDAY_NAMES.map((label, day) => ({
        day,
        label,
        siteViews: 0,
        roomViews: 0,
    }))

    const cityMap = new Map<string, { city: string; region: string | null; country: string | null; count: number }>()
    const pageMap = new Map<string, { path: string; views: number; visitors: Set<string> }>()
    const deviceMap = new Map<string, number>()
    const osMap = new Map<string, number>()
    const browserMap = new Map<string, number>()

    // Process visits oldest-to-newest so session first-touch source wins
    const chronologicalVisits = [...visits].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

    for (const v of chronologicalVisits) {
        const ts = new Date(v.createdAt).getTime()
        visitorSet.add(v.visitorId)
        if (ts >= min30AgoMs) active30mSet.add(v.visitorId)
        if (ts >= hours24AgoMs) active24hSet.add(v.visitorId)

        sessionCounts.set(v.visitorId, (sessionCounts.get(v.visitorId) || 0) + 1)

        // Acquisition channel recorded per session (ignoring internal page hops unless no external source recorded)
        if (!sessionSourceMap.has(v.sessionId)) {
            if (v.sourceChannel !== 'Internal Navigation' && v.sourceChannel !== 'Direct / Internal') {
                sessionSourceMap.set(v.sessionId, {
                    channel: v.sourceChannel,
                    host: v.referrerHost,
                    utmSource: v.utmSource,
                    utmCampaign: v.utmCampaign,
                })
            } else {
                sessionSourceMap.set(v.sessionId, {
                    channel: 'Direct / Typed URL',
                    host: null,
                    utmSource: v.utmSource,
                    utmCampaign: v.utmCampaign,
                })
            }
        } else if (
            v.sourceChannel !== 'Internal Navigation' &&
            v.sourceChannel !== 'Direct / Internal' &&
            sessionSourceMap.get(v.sessionId)?.channel === 'Direct / Typed URL'
        ) {
            sessionSourceMap.set(v.sessionId, {
                channel: v.sourceChannel,
                host: v.referrerHost,
                utmSource: v.utmSource,
                utmCampaign: v.utmCampaign,
            })
        }

        const { dateKey, hour, weekday } = toIstParts(v.createdAt)
        let bucket = timelineMap.get(dateKey)
        if (!bucket) {
            bucket = { siteViews: 0, visitorIds: new Set<string>(), roomViews: 0, signups: 0, inquiries: 0 }
            timelineMap.set(dateKey, bucket)
        }
        bucket.siteViews += 1
        bucket.visitorIds.add(v.visitorId)

        hourlyMap[hour].siteViews += 1
        weekdayMap[weekday].siteViews += 1

        // Pages
        const cleanPath = v.path.split('?')[0] || '/'
        const pageEntry = pageMap.get(cleanPath) || { path: cleanPath, views: 0, visitors: new Set<string>() }
        pageEntry.views += 1
        pageEntry.visitors.add(v.visitorId)
        pageMap.set(cleanPath, pageEntry)

        // Geo City
        const cityLabel = v.city?.trim() || 'Unknown City'
        const cityKey = `${cityLabel}|${v.region || ''}|${v.country || ''}`
        const cEntry = cityMap.get(cityKey) || {
            city: cityLabel,
            region: v.region,
            country: v.country,
            count: 0,
        }
        cEntry.count += 1
        cityMap.set(cityKey, cEntry)

        // Device, OS, Browser (weighted once per visit)
        deviceMap.set(v.deviceType, (deviceMap.get(v.deviceType) || 0) + 1)
        osMap.set(v.os, (osMap.get(v.os) || 0) + 1)
        browserMap.set(v.browser, (browserMap.get(v.browser) || 0) + 1)
    }

    // Channel, Referrer Host, Campaign aggregations across unique sessions
    const channelCounts = new Map<string, number>()
    const hostCounts = new Map<string, { host: string; channel: string; count: number }>()
    const campaignCounts = new Map<string, { source: string; campaign: string; count: number }>()

    for (const src of Array.from(sessionSourceMap.values())) {
        channelCounts.set(src.channel, (channelCounts.get(src.channel) || 0) + 1)
        if (src.host) {
            const hKey = `${src.host}|${src.channel}`
            const existing = hostCounts.get(hKey) || { host: src.host, channel: src.channel, count: 0 }
            existing.count += 1
            hostCounts.set(hKey, existing)
        }
        if (src.utmSource || src.utmCampaign) {
            const uKey = `${src.utmSource || 'direct'}|${src.utmCampaign || 'none'}`
            const existing = campaignCounts.get(uKey) || {
                source: src.utmSource || 'direct',
                campaign: src.utmCampaign || '(none)',
                count: 0,
            }
            existing.count += 1
            campaignCounts.set(uKey, existing)
        }
    }

    // Room Views processing (includes historical views across all rooms!)
    const areaMap = new Map<string, { area: string; views: number; roomCounts: Map<string, number> }>()
    const recentRoomViews: WebsiteInsightsData['recentRoomViews'] = []

    for (const rv of roomViewsRes.rows) {
        const { dateKey, hour, weekday } = toIstParts(rv.created_at)
        let bucket = timelineMap.get(dateKey)
        if (!bucket) {
            bucket = { siteViews: 0, visitorIds: new Set<string>(), roomViews: 0, signups: 0, inquiries: 0 }
            timelineMap.set(dateKey, bucket)
        }
        bucket.roomViews += 1
        hourlyMap[hour].roomViews += 1
        weekdayMap[weekday].roomViews += 1

        const meta = roomMap.get(rv.room_id)
        const area = meta?.area || 'Unlisted Area'
        const title = meta?.title || `Room ${rv.room_id?.slice(0, 6)}`
        const areaEntry = areaMap.get(area) || { area, views: 0, roomCounts: new Map<string, number>() }
        areaEntry.views += 1
        areaEntry.roomCounts.set(title, (areaEntry.roomCounts.get(title) || 0) + 1)
        areaMap.set(area, areaEntry)

        if (recentRoomViews.length < 20) {
            recentRoomViews.push({
                id: rv.id,
                roomId: rv.room_id,
                roomTitle: title,
                area,
                createdAt: rv.created_at,
            })
        }
    }

    // Signups & Inquiries on timeline
    for (const p of profilesRes.rows) {
        const { dateKey } = toIstParts(p.created_at)
        const bucket = timelineMap.get(dateKey) || {
            siteViews: 0,
            visitorIds: new Set<string>(),
            roomViews: 0,
            signups: 0,
            inquiries: 0,
        }
        bucket.signups += 1
        timelineMap.set(dateKey, bucket)
    }

    for (const inq of inquiriesRes.rows) {
        const { dateKey } = toIstParts(inq.created_at)
        const bucket = timelineMap.get(dateKey) || {
            siteViews: 0,
            visitorIds: new Set<string>(),
            roomViews: 0,
            signups: 0,
            inquiries: 0,
        }
        bucket.inquiries += 1
        timelineMap.set(dateKey, bucket)
    }

    // Build chronological timeline (cap to last 30 active days for crisp chart readability unless 24h)
    const timeline: TimelineBucket[] = Array.from(timelineMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-30)
        .map(([date, b]) => ({
            date,
            label: new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric',
            }),
            siteViews: b.siteViews,
            uniqueVisitors: b.visitorIds.size,
            roomViews: b.roomViews,
            signups: b.signups,
            inquiries: b.inquiries,
        }))

    let returningVisitors = 0
    for (const count of Array.from(sessionCounts.values())) {
        if (count > 1) returningVisitors += 1
    }
    const uniqueVisitors = visitorSet.size
    const newVisitors = Math.max(0, uniqueVisitors - returningVisitors)

    const totalSessions = sessionSourceMap.size || 1
    const totalVisitsCount = visits.length || 1

    const roomAreas = Array.from(areaMap.values())
        .sort((a, b) => b.views - a.views)
        .slice(0, 10)
        .map((a) => {
            let topRoom = 'Listing'
            let maxC = 0
            for (const [t, c] of Array.from(a.roomCounts.entries())) {
                if (c > maxC) {
                    maxC = c
                    topRoom = t
                }
            }
            return { area: a.area, views: a.views, topRoom }
        })

    return {
        range,
        generatedAt: new Date().toISOString(),
        trackingMode: hasDedicatedTable ? 'dedicated' : 'fallback_blog_views',
        summary: {
            sitePageViews: visits.length,
            uniqueVisitors,
            newVisitors,
            returningVisitors,
            activeLast30m: active30mSet.size,
            activeLast24h: active24hSet.size,
            roomViewsInRange: roomViewsRes.rows.length,
            roomViewsAllTime: roomViewsAllTime || roomViewsRes.rows.length,
            blogReadsInRange,
            signupsInRange: profilesRes.rows.length,
            inquiriesInRange: inquiriesRes.rows.length,
        },
        timeline,
        hourlyDistribution: hourlyMap,
        weekdayDistribution: weekdayMap,
        whereFrom: {
            channels: Array.from(channelCounts.entries())
                .map(([name, count]) => ({
                    name,
                    count,
                    share: Math.round((count / totalSessions) * 100),
                }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10),
            referrers: topSorted(Array.from(hostCounts.values()), 10),
            campaigns: topSorted(Array.from(campaignCounts.values()), 10),
            cities: topSorted(Array.from(cityMap.values()), 12),
            roomAreas,
            topPages: Array.from(pageMap.values())
                .map((p) => ({ path: p.path, views: p.views, uniqueVisitors: p.visitors.size }))
                .sort((a, b) => b.views - a.views)
                .slice(0, 12),
            devices: Array.from(deviceMap.entries())
                .map(([label, count]) => ({
                    label,
                    count,
                    share: Math.round((count / totalVisitsCount) * 100),
                }))
                .sort((a, b) => b.count - a.count),
            os: Array.from(osMap.entries())
                .map(([label, count]) => ({ label, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8),
            browsers: Array.from(browserMap.entries())
                .map(([label, count]) => ({ label, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8),
        },
        recentVisits: visits.slice(0, 40),
        recentRoomViews,
    }
}
