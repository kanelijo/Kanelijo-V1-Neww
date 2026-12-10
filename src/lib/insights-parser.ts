export interface ParsedUserAgent {
    deviceType: 'Mobile' | 'Tablet' | 'Desktop' | 'Android WebView' | 'Bot'
    browser: string
    os: string
    isBot: boolean
}

export interface ClassifiedSource {
    sourceChannel: string
    referrerHost: string | null
}

export interface FallbackVisitMeta {
    kind: 'visit'
    channel: string
    host: string | null
    rawReferrer: string | null
    utmSource: string | null
    utmMedium: string | null
    utmCampaign: string | null
    region: string | null
    country: string | null
    device: string
    browser: string
    os: string
    width: number | null
}

export const VISIT_SLUG_PREFIX = '__visit__:'

export function parseUserAgent(uaRaw?: string | null): ParsedUserAgent {
    const ua = (uaRaw || '').trim()
    if (!ua) {
        return { deviceType: 'Desktop', browser: 'Unknown', os: 'Unknown', isBot: false }
    }

    const lower = ua.toLowerCase()

    // Bot detection
    const isBot = /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|headlesschrome|lighthouse|pingdom|uptime/i.test(
        lower
    )

    // OS detection
    let os = 'Other'
    if (lower.includes('android')) os = 'Android'
    else if (/iphone|ipad|ipod/.test(lower)) os = 'iOS'
    else if (lower.includes('windows')) os = 'Windows'
    else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS'
    else if (lower.includes('linux') || lower.includes('cros')) os = 'Linux'

    // Browser detection
    let browser = 'Other'
    if (isBot) browser = 'Bot / Crawler'
    else if (lower.includes('wv') || lower.includes('kanelijo-app') || lower.includes('kanelijoapp')) browser = 'Kanelijo App / WebView'
    else if (lower.includes('edg/') || lower.includes('edga')) browser = 'Edge'
    else if (lower.includes('samsungbrowser')) browser = 'Samsung Internet'
    else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera'
    else if (lower.includes('firefox') || lower.includes('fxios')) browser = 'Firefox'
    else if (lower.includes('chrome') || lower.includes('crios')) browser = 'Chrome'
    else if (lower.includes('safari')) browser = 'Safari'

    // Device type detection
    let deviceType: ParsedUserAgent['deviceType'] = 'Desktop'
    if (isBot) {
        deviceType = 'Bot'
    } else if (os === 'Android' && (lower.includes('; wv)') || lower.includes('kanelijo-app'))) {
        deviceType = 'Android WebView'
    } else if (/ipad|tablet|playbook|silk/.test(lower) || (lower.includes('android') && !lower.includes('mobile'))) {
        deviceType = 'Tablet'
    } else if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/.test(lower)) {
        deviceType = 'Mobile'
    }

    return { deviceType, browser, os, isBot }
}

export function classifyTrafficSource(input: {
    referrerUrl?: string | null
    utmSource?: string | null
    isInternalHop?: boolean
}): ClassifiedSource {
    if (input.isInternalHop) {
        return { sourceChannel: 'Internal Navigation', referrerHost: 'kanelijo.com' }
    }

    const utm = (input.utmSource || '').trim().toLowerCase()
    if (utm) {
        if (utm.includes('google')) return { sourceChannel: 'Google Search', referrerHost: 'google.com' }
        if (utm.includes('insta') || utm === 'ig') return { sourceChannel: 'Instagram', referrerHost: 'instagram.com' }
        if (utm.includes('whatsapp') || utm === 'wa') return { sourceChannel: 'WhatsApp', referrerHost: 'wa.me' }
        if (utm.includes('youtube') || utm === 'yt') return { sourceChannel: 'YouTube', referrerHost: 'youtube.com' }
        if (utm.includes('facebook') || utm === 'fb') return { sourceChannel: 'Facebook', referrerHost: 'facebook.com' }
        if (utm.includes('telegram') || utm === 'tg') return { sourceChannel: 'Telegram', referrerHost: 't.me' }
        if (utm.includes('linkedin')) return { sourceChannel: 'LinkedIn', referrerHost: 'linkedin.com' }
        if (utm.includes('twitter') || utm === 'x') return { sourceChannel: 'X / Twitter', referrerHost: 'x.com' }
        return {
            sourceChannel: `Campaign: ${input.utmSource?.trim()}`,
            referrerHost: input.utmSource?.trim() || null,
        }
    }

    const rawRef = (input.referrerUrl || '').trim()
    if (!rawRef) {
        return { sourceChannel: 'Direct / Typed URL', referrerHost: null }
    }

    // Handle Android app intent referrers (e.g. Google Search App / QuickSearchBox)
    if (rawRef.startsWith('android-app://')) {
        if (rawRef.includes('googlequicksearchbox') || rawRef.includes('google')) {
            return { sourceChannel: 'Google Search', referrerHost: 'google-app' }
        }
        if (rawRef.includes('whatsapp')) return { sourceChannel: 'WhatsApp', referrerHost: 'whatsapp-app' }
        if (rawRef.includes('instagram')) return { sourceChannel: 'Instagram', referrerHost: 'instagram-app' }
        if (rawRef.includes('youtube')) return { sourceChannel: 'YouTube', referrerHost: 'youtube-app' }
        return { sourceChannel: 'Android App', referrerHost: rawRef.replace('android-app://', '').split('/')[0] }
    }

    let host = ''
    try {
        host = new URL(rawRef).hostname.toLowerCase().replace(/^www\./, '')
    } catch {
        host = rawRef.toLowerCase().replace(/^www\./, '')
    }

    if (!host) return { sourceChannel: 'Direct / Typed URL', referrerHost: null }

    if (
        host === 'kanelijo.com' ||
        host.endsWith('.kanelijo.com') ||
        host === 'localhost' ||
        host.startsWith('127.0.0.1')
    ) {
        return { sourceChannel: 'Direct / Internal', referrerHost: host }
    }

    if (host.includes('google.')) return { sourceChannel: 'Google Search', referrerHost: host }
    if (host.includes('bing.com') || host.includes('duckduckgo.') || host.includes('yahoo.') || host.includes('search.')) {
        return { sourceChannel: 'Other Search', referrerHost: host }
    }
    if (host.includes('instagram.com')) return { sourceChannel: 'Instagram', referrerHost: host }
    if (host.includes('whatsapp.com') || host === 'wa.me') return { sourceChannel: 'WhatsApp', referrerHost: host }
    if (host.includes('youtube.com') || host === 'youtu.be') return { sourceChannel: 'YouTube', referrerHost: host }
    if (host.includes('facebook.com') || host === 'fb.com' || host === 'm.facebook.com') {
        return { sourceChannel: 'Facebook', referrerHost: host }
    }
    if (host === 't.me' || host.includes('telegram.')) return { sourceChannel: 'Telegram', referrerHost: host }
    if (host.includes('linkedin.com') || host === 'lnkd.in') return { sourceChannel: 'LinkedIn', referrerHost: host }
    if (host === 't.co' || host.includes('twitter.com') || host === 'x.com') {
        return { sourceChannel: 'X / Twitter', referrerHost: host }
    }

    return { sourceChannel: 'Referral Link', referrerHost: host }
}

function safeDecode(value: string | null): string | null {
    if (!value) return null
    const trimmed = value.trim()
    if (!trimmed) return null
    try {
        return decodeURIComponent(trimmed)
    } catch {
        return trimmed
    }
}

export function extractGeoFromHeaders(headers: Headers): {
    city: string | null
    region: string | null
    country: string | null
} {
    const city =
        safeDecode(headers.get('x-vercel-ip-city')) ||
        safeDecode(headers.get('cf-ipcity')) ||
        safeDecode(headers.get('x-city'))

    const region =
        safeDecode(headers.get('x-vercel-ip-country-region')) ||
        safeDecode(headers.get('x-region'))

    const country =
        safeDecode(headers.get('x-vercel-ip-country')) ||
        safeDecode(headers.get('cf-ipcountry'))

    return { city, region, country }
}

export function encodeFallbackMeta(meta: FallbackVisitMeta): string {
    return JSON.stringify(meta)
}

export function decodeFallbackMeta(raw: string | null): FallbackVisitMeta | null {
    if (!raw || !raw.startsWith('{')) return null
    try {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.kind === 'visit') {
            return parsed as FallbackVisitMeta
        }
    } catch {
        // Not a fallback JSON payload
    }
    return null
}

/** Format timestamp to IST YYYY-MM-DD, weekday index (0-6), and hour (0-23) */
export function toIstParts(isoDate: string): {
    dateKey: string
    hour: number
    weekday: number
} {
    const utcMs = new Date(isoDate).getTime()
    // Shift +5h 30m into IST frame so UTC accessors yield IST calendar/hour parts deterministically
    const istDate = new Date(utcMs + 19800000)
    const yyyy = istDate.getUTCFullYear()
    const mm = String(istDate.getUTCMonth() + 1).padStart(2, '0')
    const dd = String(istDate.getUTCDate()).padStart(2, '0')
    return {
        dateKey: `${yyyy}-${mm}-${dd}`,
        hour: istDate.getUTCHours(),
        weekday: istDate.getUTCDay(),
    }
}
