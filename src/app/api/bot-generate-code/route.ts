import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import crypto from 'crypto'

function generateSecureClaimCode() {
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    const numbers = '23456789'
    const symbols = '!@#$%&*'

    const getRandomChar = (charset: string) => charset[crypto.randomInt(0, charset.length)]

    const l = getRandomChar(letters)
    const n = getRandomChar(numbers)
    const s = getRandomChar(symbols)
    
    const all = letters + numbers + symbols
    const extra = getRandomChar(all)

    let codeArr = [l, n, s, extra]
    
    for (let i = codeArr.length - 1; i > 0; i--) {
        const j = crypto.randomInt(0, i + 1)
        const temp = codeArr[i]
        codeArr[i] = codeArr[j]
        codeArr[j] = temp
    }

    return `KAN-${codeArr.join('')}`
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { roomId, secret } = body

        if (secret !== process.env.BOT_LISTING_SECRET) {
            return NextResponse.json({ error: 'Unauthorized: Invalid bot secret.' }, { status: 401 })
        }

        if (!roomId) {
            return NextResponse.json({ error: 'Missing roomId' }, { status: 400 })
        }

        const supabase = createClient()

        // Verify the room exists and belongs to the fallback admin
        const { data: room, error: roomError } = await supabase
            .from('rooms')
            .select('id, owner_id, claim_code')
            .eq('id', roomId)
            .single()

        if (roomError || !room) {
            return NextResponse.json({ error: 'Room not found.' }, { status: 404 })
        }

        // If it already has a claim code, just return it
        if (room.claim_code) {
            return NextResponse.json({ success: true, claimCode: room.claim_code })
        }

        // Fetch the fallback Kanelijo Team profile (the first user created)
        const { data: fallbackProfile } = await supabase
            .from('profiles')
            .select('id')
            .order('created_at', { ascending: true })
            .limit(1)
            .single()

        // SECURITY CHECK: If the room is NOT owned by the fallback admin, it has been officially claimed!
        if (fallbackProfile && room.owner_id !== fallbackProfile.id) {
            return NextResponse.json({ error: 'This room is already secured and claimed by a verified owner.' }, { status: 403 })
        }

        // Generate a new secure claim code
        const newClaimCode = generateSecureClaimCode()

        // Update the room with the new claim code
        const { error: updateError } = await supabase
            .from('rooms')
            .update({ claim_code: newClaimCode })
            .eq('id', roomId)

        if (updateError) {
            return NextResponse.json({ error: 'Database update failed.' }, { status: 500 })
        }

        return NextResponse.json({ success: true, claimCode: newClaimCode })

    } catch (err: any) {
        console.error('Bot Generate Code Error:', err)
        return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 })
    }
}
