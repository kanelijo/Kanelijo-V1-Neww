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
        const { ownerPhone, action, roomId, newStatus } = body

        if (!ownerPhone) {
            return NextResponse.json({ error: 'Missing owner phone' }, { status: 400 })
        }

        const cleanPhone = ownerPhone.replace(/\D/g, '').replace(/^91/, '')
        const adminSupabase = createAdminClient()

        // 1. Resolve Profile
        const { data: profile } = await adminSupabase
            .from('profiles')
            .select('id')
            .eq('phone', cleanPhone)
            .single()

        if (!profile) {
            return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
        }

        // 2. Perform Action
        if (action === 'get_rooms') {
            const { data: rooms, error } = await adminSupabase
                .from('rooms')
                .select('id, title, status, room_type, rent_monthly')
                .eq('owner_id', profile.id)
                .order('created_at', { ascending: false })
            
            if (error) return NextResponse.json({ error: 'DB Error fetching rooms' }, { status: 500 })
            return NextResponse.json({ success: true, rooms })
        } 
        else if (action === 'toggle_status') {
            if (!roomId || !newStatus) return NextResponse.json({ error: 'Missing logic params' }, { status: 400 })
            
            const { error } = await adminSupabase
                .from('rooms')
                .update({ status: newStatus })
                .eq('id', roomId)
                .eq('owner_id', profile.id) // Ensure security
            
            if (error) return NextResponse.json({ error: 'DB Error updating room' }, { status: 500 })
            return NextResponse.json({ success: true, message: 'Updated' })
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })

    } catch (err: any) {
        console.error('Bot Manage API Error:', err)
        return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
}
