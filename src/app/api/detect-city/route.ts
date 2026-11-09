import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Server-side City Detection Route
 * Uses client IP & reverse-IP lookup or geo-headers to detect if user is in Bhopal, Sehore, Indore, etc.
 */
export async function GET(req: NextRequest) {
    // 1. Check geo headers (Vercel / Cloudflare)
    const headerCity =
        req.headers.get('x-vercel-ip-city') ||
        req.headers.get('cf-ipcity') ||
        req.headers.get('x-city')

    if (headerCity) {
        const lower = headerCity.toLowerCase()
        if (lower.includes('sehore')) return NextResponse.json({ city: 'Sehore', source: 'header' })
        if (lower.includes('indore')) return NextResponse.json({ city: 'Indore', source: 'header' })
        if (lower.includes('bhopal')) return NextResponse.json({ city: 'Bhopal', source: 'header' })
    }

    // 2. Check client IP
    const forwarded = req.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0].trim() : ''

    if (ip && ip !== '127.0.0.1' && ip !== '::1') {
        try {
            const controller = new AbortController()
            const timer = setTimeout(() => controller.abort(), 1800)

            const res = await fetch(`https://ipwho.is/${ip}`, {
                signal: controller.signal
            })
            clearTimeout(timer)
            const data = await res.json()

            if (data && data.success) {
                const detectedCity = data.city || ''
                const lower = detectedCity.toLowerCase()
                if (lower.includes('sehore')) return NextResponse.json({ city: 'Sehore', source: 'ip' })
                if (lower.includes('indore')) return NextResponse.json({ city: 'Indore', source: 'ip' })
                if (lower.includes('bhopal')) return NextResponse.json({ city: 'Bhopal', source: 'ip' })

                // Check distance if coordinates are returned
                if (data.latitude && data.longitude) {
                    const lat = parseFloat(data.latitude)
                    const lng = parseFloat(data.longitude)
                    // Sehore center: 23.2033, 77.0844
                    const dSehore = Math.hypot(lat - 23.2033, lng - 77.0844)
                    // Bhopal center: 23.2599, 77.4126
                    const dBhopal = Math.hypot(lat - 23.2599, lng - 77.4126)

                    if (dSehore < 0.25) return NextResponse.json({ city: 'Sehore', source: 'ip-coords' })
                    if (dBhopal < 0.35) return NextResponse.json({ city: 'Bhopal', source: 'ip-coords' })
                }
            }
        } catch {}
    }

    // Default to Bhopal (primary student center)
    return NextResponse.json({ city: 'Bhopal', source: 'default' })
}
