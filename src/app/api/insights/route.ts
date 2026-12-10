import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/utils/supabase/server'
import { buildWebsiteInsights, type InsightsRange } from '@/lib/insights-aggregator'

export const dynamic = 'force-dynamic'

const VALID_RANGES = new Set<InsightsRange>(['24h', '7d', '30d', 'all'])

async function isAuthorizedForInsights(): Promise<boolean> {
    const cookieStore = cookies()
    if (cookieStore.get('dev_auth')?.value === 'authenticated') {
        return true
    }

    const supabase = createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return false

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle()

    return profile?.role === 'admin'
}

export async function GET(req: NextRequest) {
    try {
        const authorized = await isAuthorizedForInsights()
        if (!authorized) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const rawRange = (req.nextUrl.searchParams.get('range') || '7d') as InsightsRange
        const range: InsightsRange = VALID_RANGES.has(rawRange) ? rawRange : '7d'

        const insights = await buildWebsiteInsights(range)
        return NextResponse.json(insights, {
            headers: {
                'Cache-Control': 'no-store, max-age=0',
            },
        })
    } catch (error: any) {
        console.error('[GET /api/insights] Error:', error)
        return NextResponse.json(
            { error: error?.message || 'Failed to compute website insights' },
            { status: 500 }
        )
    }
}
