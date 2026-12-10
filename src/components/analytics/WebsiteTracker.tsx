'use client'

import { Suspense, useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { getStoredCity } from '@/utils/userCityDetection'

const VID_KEY = 'kanelijo_visitor_id'
const SID_KEY = 'kanelijo_session_id'
const SESSION_ENTRY_KEY = 'kanelijo_session_entry'
const LAST_HIT_KEY = 'kanelijo_last_visit_hit'

function getOrCreateId(storage: Storage, key: string, prefix: string): string {
    try {
        const existing = storage.getItem(key)
        if (existing) return existing
        const fresh = `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
        storage.setItem(key, fresh)
        return fresh
    } catch {
        return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
    }
}

function TrackerInner() {
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const lastTrackedRef = useRef<string>('')

    useEffect(() => {
        if (!pathname) return
        if (
            pathname.startsWith('/admin') ||
            pathname.startsWith('/dev') ||
            pathname.startsWith('/api')
        ) {
            return
        }

        const qs = searchParams?.toString()
        const fullPath = qs ? `${pathname}?${qs}` : pathname

        // Guard against React StrictMode double-fire in dev or identical rapid refreshes (< 12s)
        if (lastTrackedRef.current === fullPath) return
        try {
            const rawLast = sessionStorage.getItem(LAST_HIT_KEY)
            if (rawLast) {
                const parsed = JSON.parse(rawLast)
                if (parsed?.path === fullPath && Date.now() - Number(parsed.ts || 0) < 12000) {
                    return
                }
            }
            sessionStorage.setItem(LAST_HIT_KEY, JSON.stringify({ path: fullPath, ts: Date.now() }))
        } catch {
            // Ignore sessionStorage unavailable errors
        }

        lastTrackedRef.current = fullPath

        const timer = setTimeout(() => {
            try {
                const visitorId = getOrCreateId(localStorage, VID_KEY, 'knlv')
                const sessionId = getOrCreateId(sessionStorage, SID_KEY, 'knls')

                // Record external referrer & UTMs strictly on first load of session
                let isInternalHop = true
                const utmSource = searchParams?.get('utm_source') || searchParams?.get('ref') || null
                const utmMedium = searchParams?.get('utm_medium') || null
                const utmCampaign = searchParams?.get('utm_campaign') || null

                if (!sessionStorage.getItem(SESSION_ENTRY_KEY)) {
                    sessionStorage.setItem(SESSION_ENTRY_KEY, '1')
                    isInternalHop = false
                } else if (utmSource) {
                    // Explicit UTM link clicked later should still be attributed
                    isInternalHop = false
                }

                const payload = {
                    path: pathname,
                    visitorId,
                    sessionId,
                    referrer: isInternalHop ? null : document.referrer || null,
                    utmSource,
                    utmMedium,
                    utmCampaign,
                    isInternalHop,
                    screenWidth: window.innerWidth || null,
                    clientCity: getStoredCity() || null,
                }

                fetch('/api/insights/track', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                    keepalive: true,
                }).catch(() => {})
            } catch {
                // Telemetry must never interrupt UI
            }
        }, 300)

        return () => clearTimeout(timer)
    }, [pathname, searchParams])

    return null
}

export default function WebsiteTracker() {
    return (
        <Suspense fallback={null}>
            <TrackerInner />
        </Suspense>
    )
}
