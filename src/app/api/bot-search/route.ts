import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/utils/supabase/admin'

const BOT_SECRET = process.env.BOT_LISTING_SECRET || 'knlj_bot_secret_2026'

export async function POST(req: NextRequest) {
    try {
        const authHeader = req.headers.get('x-bot-secret')
        if (authHeader !== BOT_SECRET) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await req.json()
        const { queryStr = '', area = '' } = body

        const adminSupabase = createAdminClient()

        // Extract budget heuristic safely
        let maxBudget = 5000;
        const numbers = queryStr.match(/\b\d{3,4}\b/g); 
        if (numbers && numbers.length > 0) {
            // Find the highest number that looks like rent
            const rentNumbers = numbers.map(Number).filter(n => n >= 500 && n <= 15000);
            if (rentNumbers.length > 0) {
                maxBudget = Math.max(...rentNumbers);
            }
        }

        let dbQuery = adminSupabase
            .from('rooms')
            .select('id, title, rent_monthly, location_area, room_type, status, images, amenities, landmark, address, tenant_type')
            .eq('status', 'available')
            .lte('rent_monthly', maxBudget)
            .order('created_at', { ascending: false })
            .limit(5)

        if (area && area !== 'Unknown') {
            dbQuery = dbQuery.ilike('location_area', `%${area}%`)
        }

        const { data: rooms, error } = await dbQuery

        if (error) {
            console.error('Room bot search error:', error)
            return NextResponse.json({ error: 'Database search failed' }, { status: 500 })
        }

        return NextResponse.json({ success: true, rooms })

    } catch (err: any) {
        console.error('Bot Search API Error:', err)
        return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
}
