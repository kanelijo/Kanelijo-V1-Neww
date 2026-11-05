import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}))
        const { slug } = body

        if (!slug || typeof slug !== 'string') {
            return NextResponse.json({ error: 'Missing slug' }, { status: 400 })
        }

        // Telemetry is automatically captured via Vercel Web Analytics & PostHog (0 database queries/storage)
        return NextResponse.json({ success: true, tracking: 'vercel-analytics' })
    } catch {
        return NextResponse.json({ success: true })
    }
}
