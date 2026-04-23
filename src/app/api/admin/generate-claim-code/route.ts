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
        const supabase = createClient()
        
        // 1. Verify User is logged in and is an Admin
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (profile?.role !== 'admin') return NextResponse.json({ error: 'Permission Denied. Admins only.' }, { status: 403 })

        // 2. Parse payload
        const { roomId } = await req.json()
        if (!roomId) return NextResponse.json({ error: 'roomId required' }, { status: 400 })

        // 3. Check room
        const { data: room, error } = await supabase.from('rooms').select('id, claim_code, owner_id').eq('id', roomId).single()
        if (error || !room) return NextResponse.json({ error: 'Room not found' }, { status: 404 })

        if (room.claim_code) return NextResponse.json({ success: true, claimCode: room.claim_code })

        // 4. Generate and save
        const claimCode = generateSecureClaimCode()
        const { error: updateError } = await supabase.from('rooms').update({ claim_code: claimCode }).eq('id', roomId)

        if (updateError) return NextResponse.json({ error: 'Failed to save code' }, { status: 500 })

        return NextResponse.json({ success: true, claimCode })

    } catch (err: any) {
        console.error('Admin code generation error', err)
        return NextResponse.json({ error: 'Internal error' }, { status: 500 })
    }
}
