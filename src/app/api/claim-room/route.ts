import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const { claim_code } = body

        if (!claim_code) {
            return NextResponse.json({ error: 'No claim code provided' }, { status: 400 })
        }

        const supabase = createClient()
        
        // Ensure user is authenticated
        const { data: userData, error: userError } = await supabase.auth.getUser()
        if (userError || !userData?.user) {
            return NextResponse.json({ error: 'Unauthorized. You must be logged in to claim a room.' }, { status: 401 })
        }

        const userId = userData.user.id

        // Fetch user's profile ID
        const { data: profile } = await supabase
            .from('profiles')
            .select('id, role')
            .eq('id', userId)
            .single()

        if (!profile) {
            return NextResponse.json({ error: 'User profile not found.' }, { status: 404 })
        }

        // Clean up the claim code
        const cleanCode = claim_code.trim().toUpperCase()

        // Verify if a room exists with this claim code
        // We use the admin client here because if the room isn't public, or RLS affects select, we still need to find it by claim_code
        const adminSupabase = createAdminClient()
        
        const { data: room, error: roomError } = await adminSupabase
            .from('rooms')
            .select('id, owner_id')
            .eq('claim_code', cleanCode)
            .single()

        if (roomError || !room) {
            return NextResponse.json({ error: 'Invalid claim code. No matching room found.' }, { status: 404 })
        }

        if (room.owner_id === profile.id) {
            return NextResponse.json({ success: true, message: 'You already own this room.' })
        }

        // 1. Transfer ownership of the room (Requires Admin bypass for RLS)
        const { error: updateError } = await adminSupabase
            .from('rooms')
            .update({ 
                owner_id: profile.id,
                claim_code: null // Remove code after successful claim to prevent reuse
            })
            .eq('id', room.id)

        if (updateError) {
            console.error('RLS/Update bypass failed:', updateError)
            return NextResponse.json({ error: 'Failed to transfer ownership.' }, { status: 500 })
        }

        // 2. If the user was a student, magically upgrade them to an Owner!
        if (profile.role !== 'owner') {
            await supabase
                .from('profiles')
                .update({ role: 'owner' })
                .eq('id', profile.id)
                
            // Also update auth metadata
            await supabase.auth.updateUser({
                data: { role: 'owner' }
            })
        }

        console.log(`✅ successfully transferred room ${room.id} to owner ${profile.id} via claim code ${cleanCode}`)

        return NextResponse.json({ success: true, message: 'Room successfully claimed!' })

    } catch (err: any) {
        console.error('Room Claim Error:', err)
        return NextResponse.json({ error: 'An unexpected error occurred' }, { status: 500 })
    }
}
