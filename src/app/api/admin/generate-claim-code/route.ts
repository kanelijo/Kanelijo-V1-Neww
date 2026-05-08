import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import crypto from 'crypto'

export async function POST(req: Request) {
    try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized', success: false }, { status: 401 })
        }

        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()

        if (profile?.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required', success: false }, { status: 403 })
        }

        const { roomId } = await req.json()
        
        if (!roomId) {
            return NextResponse.json({ error: 'Room ID is required', success: false }, { status: 400 })
        }

        // Check if room already has a code
        const { data: room, error: roomError } = await supabase
            .from('rooms')
            .select('claim_code')
            .eq('id', roomId)
            .single()

        if (roomError) {
            return NextResponse.json({ error: 'Room not found', success: false }, { status: 404 })
        }

        if (room.claim_code) {
            return NextResponse.json({ success: true, claimCode: room.claim_code })
        }

        // Generate a new 8-character secure alphanumeric code
        const claimCode = crypto.randomBytes(4).toString('hex').toUpperCase()

        const { error: updateError } = await supabase
            .from('rooms')
            .update({ claim_code: claimCode })
            .eq('id', roomId)

        if (updateError) {
            return NextResponse.json({ error: 'Database update failed', success: false }, { status: 500 })
        }

        return NextResponse.json({ success: true, claimCode })

    } catch (e: any) {
        return NextResponse.json({ error: 'Internal Server Error', success: false }, { status: 500 })
    }
}
