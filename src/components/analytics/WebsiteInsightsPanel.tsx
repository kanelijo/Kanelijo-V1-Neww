'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
    Activity,
    ArrowUpRight,
    BarChart3,
    Calendar,
    Check,
    Clock,
    Copy,
    Database,
    Download,
    Globe,
    Home,
    MapPin,
    Monitor,
    RefreshCw,
    Share2,
    Smartphone,
    TrendingUp,
    UserPlus,
    Users,
} from 'lucide-react'
import type { InsightsRange, WebsiteInsightsData } from '@/lib/insights-aggregator'

const RANGE_OPTIONS: { id: InsightsRange; label: string }[] = [
    { id: '24h', label: '24 Hours' },
    { id: '7d', label: '7 Days' },
    { id: '30d', label: '30 Days' },
    { id: 'all', label: 'All Time' },
]

const UPGRADE_SQL = `CREATE TABLE IF NOT EXISTS public.website_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    referrer TEXT,
    referrer_host TEXT,
    source_channel TEXT NOT NULL DEFAULT 'Direct',
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    city TEXT,
    region TEXT,
    country TEXT,
    device_type TEXT NOT NULL DEFAULT 'Desktop',
    browser TEXT,
    os TEXT,
    screen_width INTEGER,
    is_bot BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_website_visits_created_at ON public.website_visits (created_at DESC);
ALTER TABLE public.website_visits ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can log website visits" ON public.website_visits;
CREATE POLICY "Public can log website visits" ON public.website_visits FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Service role can manage website visits" ON public.website_visits;
CREATE POLICY "Service role can manage website visits" ON public.website_visits FOR ALL USING (auth.role() = 'service_role') WITH CHECK (auth.role() = 'service_role');`

function channelBadgeColor(channel: string): string {
    const lower = channel.toLowerCase()
    if (lower.includes('google') || lower.includes('search')) return '#30D158'
    if (lower.includes('instagram')) return '#FF375F'
    if (lower.includes('whatsapp')) return '#30D158'
    if (lower.includes('youtube')) return '#FF375F'
    if (lower.includes('facebook') || lower.includes('linkedin') || lower.includes('twitter')) return '#AF52DE'
    if (lower.includes('direct')) return '#FF9F0A'
    return '#FF6B4A'
}

function formatIstDateTime(iso: string): string {
    return new Date(iso).toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    })
}

export default function WebsiteInsightsPanel() {
    const [range, setRange] = useState<InsightsRange>('7d')
    const [data, setData] = useState<WebsiteInsightsData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [chartMetric, setChartMetric] = useState<'all' | 'siteViews' | 'roomViews'>('all')
    const [recentTab, setRecentTab] = useState<'visits' | 'rooms'>('visits')
    const [showSql, setShowSql] = useState(false)
    const [copiedSql, setCopiedSql] = useState(false)

    const fetchInsights = useCallback(async (targetRange: InsightsRange) => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch(`/api/insights?range=${targetRange}`, {
                cache: 'no-store',
            })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                throw new Error(body?.error || `HTTP ${res.status}`)
            }
            const json: WebsiteInsightsData = await res.json()
            setData(json)
        } catch (err: any) {
            setError(err?.message || 'Unable to load website insights')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchInsights(range)
    }, [range, fetchInsights])

    const peakHour = useMemo(() => {
        if (!data) return null
        return data.hourlyDistribution.reduce(
            (best, cur) => (cur.siteViews + cur.roomViews > best.siteViews + best.roomViews ? cur : best),
            data.hourlyDistribution[0]
        )
    }, [data])

    const peakWeekday = useMemo(() => {
        if (!data) return null
        return data.weekdayDistribution.reduce(
            (best, cur) => (cur.siteViews + cur.roomViews > best.siteViews + best.roomViews ? cur : best),
            data.weekdayDistribution[0]
        )
    }, [data])

    const handleCopySql = () => {
        navigator.clipboard.writeText(UPGRADE_SQL)
        setCopiedSql(true)
        setTimeout(() => setCopiedSql(false), 2000)
    }

    const handleExportCsv = () => {
        if (!data) return
        const lines: string[] = [
            'Date,Site Page Views,Unique Visitors,Room Views,Signups,Inquiries',
            ...data.timeline.map(
                (t) => `${t.date},${t.siteViews},${t.uniqueVisitors},${t.roomViews},${t.signups},${t.inquiries}`
            ),
            '',
            'Source Channel,Sessions,Share %',
            ...data.whereFrom.channels.map((c) => `"${c.name}",${c.count},${c.share}`),
            '',
            'City,Region,Country,Visits',
            ...data.whereFrom.cities.map(
                (c) => `"${c.city}","${c.region || ''}","${c.country || ''}",${c.count}`
            ),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `kanelijo-website-insights-${data.range}-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        URL.revokeObjectURL(url)
    }

    const maxDaily = useMemo(() => {
        if (!data || data.timeline.length === 0) return 1
        return Math.max(
            1,
            ...data.timeline.map((b) =>
                chartMetric === 'siteViews'
                    ? b.siteViews
                    : chartMetric === 'roomViews'
                    ? b.roomViews
                    : b.siteViews + b.roomViews
            )
        )
    }, [data, chartMetric])

    const maxHourly = useMemo(() => {
        if (!data) return 1
        return Math.max(1, ...data.hourlyDistribution.map((h) => h.siteViews + h.roomViews))
    }, [data])

    const maxWeekday = useMemo(() => {
        if (!data) return 1
        return Math.max(1, ...data.weekdayDistribution.map((w) => w.siteViews + w.roomViews))
    }, [data])

    return (
        <div className="space-y-5">
            {/* Header & Controls Bar */}
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="w-8 h-8 rounded-lg bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 flex items-center justify-center text-[#FF9F0A]">
                            <TrendingUp className="w-4 h-4" />
                        </div>
                        <h2 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                            Website Insights
                        </h2>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#30D158]/12 text-[#30D158] border border-[#30D158]/25 text-[10px] font-semibold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#30D158] animate-pulse" />
                            IST Live Telemetry
                        </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                        How many users visit, when traffic peaks in India (IST), and where visitors come from.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Range Selector Pills */}
                    <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                        {RANGE_OPTIONS.map((opt) => (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => setRange(opt.id)}
                                className={`h-7 px-2.5 sm:px-3 rounded-md text-xs font-semibold transition-all ${
                                    range === opt.id
                                        ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F] shadow-2xs'
                                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchInsights(range)}
                        disabled={loading}
                        className="h-9 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 text-[#FF9F0A] ${loading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                    </button>

                    {data && (
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            className="h-9 px-3 rounded-lg bg-[#FF9F0A] hover:brightness-105 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export CSV</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Optional SQL Table Upgrade Banner when running via fallback blog_views store */}
            {data?.trackingMode === 'fallback_blog_views' && (
                <div className="bg-[var(--bg-surface)] border border-[#FF9F0A]/30 rounded-xl p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                            <Database className="w-4 h-4 text-[#FF9F0A] mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-semibold text-[var(--text-primary)]">
                                    Active via Zero-Downtime Fallback Store (`blog_views`)
                                </p>
                                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                                    Visitor counts, timestamps, referrers, cities, and devices are already being recorded live. Create the dedicated <code className="font-mono text-[#FF9F0A]">website_visits</code> table in Supabase for faster standalone indexing.
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                                type="button"
                                onClick={handleCopySql}
                                className="h-8 px-3 rounded-lg bg-[#FF9F0A]/12 border border-[#FF9F0A]/25 text-[#FF9F0A] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FF9F0A]/20 transition-colors"
                            >
                                {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedSql ? 'SQL Copied!' : 'Copy Setup SQL'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowSql((s) => !s)}
                                className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-medium"
                            >
                                {showSql ? 'Hide' : 'View SQL'}
                            </button>
                        </div>
                    </div>
                    {showSql && (
                        <pre className="mt-3 p-3 rounded-lg bg-[#0B0B0F] text-[#30D158] border border-white/10 text-[11px] font-mono overflow-x-auto leading-relaxed">
                            {UPGRADE_SQL}
                        </pre>
                    )}
                </div>
            )}

            {/* Loading / Error State */}
            {error && (
                <div className="bg-[#FF375F]/10 border border-[#FF375F]/25 rounded-xl p-4 text-xs font-medium text-[#FF375F]">
                    {error}
                </div>
            )}

            {loading && !data ? (
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div
                            key={i}
                            className="h-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse"
                        />
                    ))}
                </div>
            ) : data ? (
                <>
                    {/* ═══ 1. HOW MANY USERS COME (KPI ROW) ═════════════════════ */}
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                    Site Views
                                </span>
                                <Activity className="w-4 h-4 text-[#FF9F0A]" />
                            </div>
                            <p className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-1.5">
                                {data.summary.sitePageViews.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                                Active 30m: <span className="text-[#30D158] font-semibold">{data.summary.activeLast30m}</span>
                            </p>
                        </div>

                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                    Unique Visitors
                                </span>
                                <Users className="w-4 h-4 text-[#FF6B4A]" />
                            </div>
                            <p className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-1.5">
                                {data.summary.uniqueVisitors.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                                {data.summary.newVisitors} new · {data.summary.returningVisitors} returning
                            </p>
                        </div>

                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                    Room Views ({range})
                                </span>
                                <Home className="w-4 h-4 text-[#30D158]" />
                            </div>
                            <p className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-1.5">
                                {data.summary.roomViewsInRange.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                                All-time: {data.summary.roomViewsAllTime.toLocaleString('en-IN')}
                            </p>
                        </div>

                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                    New Signups
                                </span>
                                <UserPlus className="w-4 h-4 text-[#AF52DE]" />
                            </div>
                            <p className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums mt-1.5">
                                {data.summary.signupsInRange.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                                Inquiries: {data.summary.inquiriesInRange.toLocaleString('en-IN')}
                            </p>
                        </div>

                        <div className="bg-[#15151A] text-[#F5F5F7] border border-white/10 rounded-xl p-4 col-span-2 md:col-span-2 xl:col-span-1">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#98989F]">
                                    Peak Window (IST)
                                </span>
                                <Clock className="w-4 h-4 text-[#FF9F0A]" />
                            </div>
                            <p className="text-2xl font-semibold text-white tabular-nums mt-1.5">
                                {peakHour ? peakHour.label : '—'}
                            </p>
                            <p className="text-[11px] text-[#A1A1A6] mt-0.5 tabular-nums">
                                Top day: <span className="text-[#FF9F0A] font-semibold">{peakWeekday?.label || '—'}</span>
                            </p>
                        </div>
                    </div>

                    {/* ═══ 2. WHEN USERS COME (DAILY + HOURLY + WEEKDAY) ═══════════ */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                        {/* Daily Trend */}
                        <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-[#FF9F0A]" />
                                        <span>Daily Traffic Timeline</span>
                                    </h3>
                                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                                        Combined site visits and room views per day (IST)
                                    </p>
                                </div>
                                <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] self-start">
                                    {(
                                        [
                                            { id: 'all', label: 'Combined' },
                                            { id: 'siteViews', label: 'Site' },
                                            { id: 'roomViews', label: 'Rooms' },
                                        ] as const
                                    ).map((m) => (
                                        <button
                                            key={m.id}
                                            type="button"
                                            onClick={() => setChartMetric(m.id)}
                                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                                                chartMetric === m.id
                                                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xs'
                                                    : 'text-[var(--text-secondary)]'
                                            }`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {data.timeline.length > 0 ? (
                                <div className="h-44 flex items-end gap-1.5 pt-4 border-b border-[var(--border-subtle)]">
                                    {data.timeline.map((bucket) => {
                                        const val =
                                            chartMetric === 'siteViews'
                                                ? bucket.siteViews
                                                : chartMetric === 'roomViews'
                                                ? bucket.roomViews
                                                : bucket.siteViews + bucket.roomViews
                                        const pct = Math.max(4, Math.round((val / maxDaily) * 100))
                                        return (
                                            <div
                                                key={bucket.date}
                                                className="flex-1 flex flex-col items-center justify-end h-full group relative min-w-[10px]"
                                            >
                                                <div
                                                    className="w-full max-w-[26px] rounded-t-md bg-gradient-to-t from-[#FF9F0A] via-[#FF6B4A] to-[#FF375F] opacity-85 group-hover:opacity-100 transition-all"
                                                    style={{ height: `${pct}%` }}
                                                />
                                                <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-2 left-1/2 -translate-x-1/2 z-20 bg-[#0B0B0F] text-white text-[10px] px-2.5 py-1.5 rounded-lg border border-white/10 shadow-lg whitespace-nowrap tabular-nums">
                                                    <p className="font-semibold text-[#FF9F0A]">{bucket.label}</p>
                                                    <p>Site Views: {bucket.siteViews} ({bucket.uniqueVisitors} uniq)</p>
                                                    <p>Room Views: {bucket.roomViews}</p>
                                                    <p>Signups: {bucket.signups} · Inq: {bucket.inquiries}</p>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <div className="h-44 flex items-center justify-center text-xs text-[var(--text-secondary)]">
                                    No activity recorded in this timeframe yet.
                                </div>
                            )}
                            {data.timeline.length > 0 && (
                                <div className="flex justify-between text-[10px] font-medium text-[var(--text-secondary)] mt-2 tabular-nums">
                                    <span>{data.timeline[0]?.label}</span>
                                    <span>{data.timeline[Math.floor(data.timeline.length / 2)]?.label}</span>
                                    <span>{data.timeline[data.timeline.length - 1]?.label}</span>
                                </div>
                            )}
                        </div>

                        {/* Peak Hours & Weekday Distribution */}
                        <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 flex flex-col justify-between gap-4">
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-[#FF6B4A]" />
                                        <span>By Hour of Day (IST)</span>
                                    </h3>
                                    <span className="text-[11px] font-semibold text-[#FF9F0A] tabular-nums">
                                        00:00 – 23:00
                                    </span>
                                </div>

                                <div className="h-24 flex items-end gap-1 pt-2 border-b border-[var(--border-subtle)]">
                                    {data.hourlyDistribution.map((h) => {
                                        const total = h.siteViews + h.roomViews
                                        const pct = total === 0 ? 3 : Math.max(8, Math.round((total / maxHourly) * 100))
                                        const isPeak = peakHour && h.hour === peakHour.hour && total > 0
                                        return (
                                            <div
                                                key={h.hour}
                                                className="flex-1 flex flex-col items-center justify-end h-full group relative"
                                                title={`${h.label} IST — ${h.siteViews} site views, ${h.roomViews} room views`}
                                            >
                                                <div
                                                    className={`w-full rounded-t-sm transition-all ${
                                                        isPeak
                                                            ? 'bg-[#FF375F]'
                                                            : 'bg-[#FF9F0A]/75 group-hover:bg-[#FF9F0A]'
                                                    }`}
                                                    style={{ height: `${pct}%` }}
                                                />
                                            </div>
                                        )
                                    })}
                                </div>
                                <div className="flex justify-between text-[10px] text-[var(--text-secondary)] mt-1.5 tabular-nums">
                                    <span>12 AM</span>
                                    <span>6 AM</span>
                                    <span>12 PM</span>
                                    <span>6 PM</span>
                                    <span>11 PM</span>
                                </div>
                            </div>

                            {/* Weekday Strip */}
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                    By Day of Week
                                </p>
                                <div className="grid grid-cols-7 gap-1.5">
                                    {data.weekdayDistribution.map((w) => {
                                        const total = w.siteViews + w.roomViews
                                        const pct = Math.round((total / maxWeekday) * 100)
                                        return (
                                            <div
                                                key={w.day}
                                                className="bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg p-2 text-center"
                                                title={`${w.label}: ${w.siteViews} site views + ${w.roomViews} room views`}
                                            >
                                                <span className="text-[10px] font-semibold text-[var(--text-secondary)] block">
                                                    {w.label}
                                                </span>
                                                <div className="h-1.5 w-full bg-[var(--border-subtle)] rounded-full overflow-hidden my-1.5">
                                                    <div
                                                        className="h-full bg-[#FF9F0A] rounded-full"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                                <span className="text-[11px] font-semibold text-[var(--text-primary)] tabular-nums">
                                                    {total}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ═══ 3. WHERE USERS COME FROM (SOURCES, CITIES, PAGES, DEVICES) ═══ */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {/* Acquisition Channels & Referrers */}
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                    <Share2 className="w-4 h-4 text-[#FF9F0A]" />
                                    <span>Traffic Sources</span>
                                </h3>
                                <span className="text-[11px] text-[var(--text-secondary)]">By Session</span>
                            </div>

                            {data.whereFrom.channels.length > 0 ? (
                                <div className="space-y-3">
                                    {data.whereFrom.channels.map((ch) => {
                                        const color = channelBadgeColor(ch.name)
                                        return (
                                            <div key={ch.name}>
                                                <div className="flex items-center justify-between text-xs mb-1">
                                                    <span className="font-medium text-[var(--text-primary)] truncate">
                                                        {ch.name}
                                                    </span>
                                                    <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                                                        {ch.count}{' '}
                                                        <span className="text-[var(--text-secondary)] font-normal">
                                                            ({ch.share}%)
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="h-1.5 w-full bg-[var(--bg-canvas)] rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full"
                                                        style={{ width: `${Math.max(4, ch.share)}%`, backgroundColor: color }}
                                                    />
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <p className="text-xs text-[var(--text-secondary)] py-6 text-center">
                                    Visit source telemetry will appear as site traffic arrives.
                                </p>
                            )}

                            {data.whereFrom.referrers.length > 0 && (
                                <div className="pt-3 border-t border-[var(--border-subtle)]">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                        Top Referrer Domains
                                    </p>
                                    <div className="space-y-1.5">
                                        {data.whereFrom.referrers.slice(0, 5).map((r) => (
                                            <div
                                                key={`${r.host}-${r.channel}`}
                                                className="flex items-center justify-between text-xs"
                                            >
                                                <span className="text-[var(--text-secondary)] truncate flex items-center gap-1.5">
                                                    <ArrowUpRight className="w-3 h-3 text-[#FF6B4A] flex-shrink-0" />
                                                    {r.host}
                                                </span>
                                                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                                                    {r.count}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Geographic Cities + Most Viewed Room Areas */}
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-[#30D158]" />
                                    <span>Cities &amp; Locations</span>
                                </h3>
                                <span className="text-[11px] text-[var(--text-secondary)]">Geo + Demand</span>
                            </div>

                            {data.whereFrom.cities.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                        Visitor Cities (Vercel / IP)
                                    </p>
                                    {data.whereFrom.cities.slice(0, 6).map((c) => (
                                        <div
                                            key={`${c.city}-${c.region}`}
                                            className="flex items-center justify-between text-xs bg-[var(--bg-canvas)] px-3 py-2 rounded-lg border border-[var(--border-subtle)]"
                                        >
                                            <span className="font-medium text-[var(--text-primary)] truncate">
                                                {c.city}
                                                {(c.region || c.country) && (
                                                    <span className="text-[var(--text-secondary)] font-normal">
                                                        {' '}· {[c.region, c.country].filter(Boolean).join(', ')}
                                                    </span>
                                                )}
                                            </span>
                                            <span className="font-semibold text-[#30D158] tabular-nums ml-2">
                                                {c.count}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className={data.whereFrom.cities.length > 0 ? 'pt-3 border-t border-[var(--border-subtle)]' : ''}>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                    Most Searched Room Areas ({range})
                                </p>
                                {data.whereFrom.roomAreas.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {data.whereFrom.roomAreas.slice(0, 6).map((area) => (
                                            <div
                                                key={area.area}
                                                className="flex items-center justify-between gap-2 text-xs py-1"
                                            >
                                                <div className="min-w-0">
                                                    <p className="font-medium text-[var(--text-primary)] truncate">
                                                        {area.area}
                                                    </p>
                                                    <p className="text-[10px] text-[var(--text-secondary)] truncate">
                                                        Top: {area.topRoom}
                                                    </p>
                                                </div>
                                                <span className="px-2 py-0.5 rounded-full bg-[#FF9F0A]/12 text-[#FF9F0A] text-[11px] font-semibold tabular-nums flex-shrink-0">
                                                    {area.views.toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)]">No area views in range.</p>
                                )}
                            </div>
                        </div>

                        {/* Top Pages + Devices / OS / Browsers */}
                        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-[#AF52DE]" />
                                        <span>Top Pages Visited</span>
                                    </h3>
                                    <span className="text-[11px] text-[var(--text-secondary)]">Views / Uniq</span>
                                </div>

                                {data.whereFrom.topPages.length > 0 ? (
                                    <div className="space-y-1.5">
                                        {data.whereFrom.topPages.slice(0, 6).map((p) => (
                                            <div
                                                key={p.path}
                                                className="flex items-center justify-between text-xs bg-[var(--bg-canvas)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)]"
                                            >
                                                <span className="font-mono text-[11px] text-[var(--text-primary)] truncate pr-2">
                                                    {p.path}
                                                </span>
                                                <span className="font-semibold text-[var(--text-primary)] tabular-nums flex-shrink-0">
                                                    {p.views}{' '}
                                                    <span className="text-[var(--text-secondary)] font-normal">
                                                        / {p.uniqueVisitors}
                                                    </span>
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)] py-3">
                                        Page visit distribution starts populating as pages load.
                                    </p>
                                )}
                            </div>

                            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                                        <Smartphone className="w-3.5 h-3.5 text-[#FF9F0A]" />
                                        <span>Devices &amp; Platforms</span>
                                    </h4>
                                </div>

                                {data.whereFrom.devices.length > 0 ? (
                                    <>
                                        <div className="flex flex-wrap gap-1.5">
                                            {data.whereFrom.devices.map((d) => (
                                                <span
                                                    key={d.label}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-primary)] tabular-nums"
                                                >
                                                    {d.label === 'Desktop' ? (
                                                        <Monitor className="w-3 h-3 text-[#FF9F0A]" />
                                                    ) : (
                                                        <Smartphone className="w-3 h-3 text-[#FF6B4A]" />
                                                    )}
                                                    {d.label}: <strong>{d.share}%</strong>
                                                </span>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                                            <div className="bg-[var(--bg-canvas)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                                                <p className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px] mb-1">
                                                    OS
                                                </p>
                                                {data.whereFrom.os.slice(0, 4).map((o) => (
                                                    <div key={o.label} className="flex justify-between py-0.5">
                                                        <span className="text-[var(--text-primary)]">{o.label}</span>
                                                        <span className="font-semibold tabular-nums text-[var(--text-secondary)]">{o.count}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="bg-[var(--bg-canvas)] p-2.5 rounded-lg border border-[var(--border-subtle)]">
                                                <p className="font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px] mb-1">
                                                    Browser
                                                </p>
                                                {data.whereFrom.browsers.slice(0, 4).map((b) => (
                                                    <div key={b.label} className="flex justify-between py-0.5">
                                                        <span className="text-[var(--text-primary)] truncate">{b.label}</span>
                                                        <span className="font-semibold tabular-nums text-[var(--text-secondary)] ml-1">{b.count}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)]">
                                        Device &amp; OS breakdown appears with tracked visits.
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ═══ 4. LIVE ACTIVITY STREAM ═══════════════════════════════════ */}
                    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-[#FF9F0A]" />
                                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                                    Recent Activity Log
                                </h3>
                            </div>

                            <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] self-start">
                                <button
                                    type="button"
                                    onClick={() => setRecentTab('visits')}
                                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors tabular-nums ${
                                        recentTab === 'visits'
                                            ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]'
                                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    Site Visits ({data.recentVisits.length})
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRecentTab('rooms')}
                                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors tabular-nums ${
                                        recentTab === 'rooms'
                                            ? 'bg-[#1D1D1F] text-[#F5F5F7] dark:bg-[#F5F5F7] dark:text-[#0B0B0F]'
                                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                    }`}
                                >
                                    Room Views ({data.recentRoomViews.length})
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                            {recentTab === 'visits' ? (
                                data.recentVisits.length > 0 ? (
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] z-10">
                                            <tr>
                                                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                    Time (IST)
                                                </th>
                                                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                    Page
                                                </th>
                                                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                    Where From
                                                </th>
                                                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                    Location
                                                </th>
                                                <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                    Device / OS
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                                            {data.recentVisits.map((v) => (
                                                <tr key={v.id} className="hover:bg-[var(--bg-canvas)]/60">
                                                    <td className="px-4 py-2.5 text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                                                        {formatIstDateTime(v.createdAt)}
                                                    </td>
                                                    <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--text-primary)] max-w-[180px] truncate">
                                                        {v.path}
                                                    </td>
                                                    <td className="px-4 py-2.5">
                                                        <span
                                                            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold"
                                                            style={{
                                                                backgroundColor: `${channelBadgeColor(v.sourceChannel)}1F`,
                                                                color: channelBadgeColor(v.sourceChannel),
                                                            }}
                                                        >
                                                            {v.sourceChannel}
                                                        </span>
                                                        {v.referrerHost && v.referrerHost !== 'kanelijo.com' && (
                                                            <span className="ml-1.5 text-[11px] text-[var(--text-secondary)]">
                                                                ({v.referrerHost})
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-[var(--text-primary)] whitespace-nowrap">
                                                        {v.city || '—'}
                                                        {v.region ? `, ${v.region}` : ''}
                                                    </td>
                                                    <td className="px-4 py-2.5 text-[var(--text-secondary)] whitespace-nowrap">
                                                        {v.deviceType} · {v.os} · {v.browser}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
                                        No site visits captured yet — browse `/` or `/rooms` to test live beacon capture.
                                    </div>
                                )
                            ) : (
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] z-10">
                                        <tr>
                                            <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                Time (IST)
                                            </th>
                                            <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                Room Listing
                                            </th>
                                            <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                                                Area / Landmark
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                                        {data.recentRoomViews.map((rv) => (
                                            <tr key={rv.id} className="hover:bg-[var(--bg-canvas)]/60">
                                                <td className="px-4 py-2.5 text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                                                    {formatIstDateTime(rv.createdAt)}
                                                </td>
                                                <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                                                    {rv.roomTitle}
                                                </td>
                                                <td className="px-4 py-2.5 text-[var(--text-secondary)]">
                                                    {rv.area}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    )
}
