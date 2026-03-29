'use server'

import { createClient } from '@/utils/supabase/server'
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp'
import { redirect } from 'next/navigation'

export async function processTestUnlock(roomId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
        throw new Error('Not logged in')
    }

    // 1. Fetch the Room to get the Owner's Phone Number
    const { data: room } = await supabase
        .from('rooms')
        .select(`
            owner_id,
            profiles!owner_id (
                phone,
                full_name
            )
        `)
        .eq('id', roomId)
        .single()

    if (!room) throw new Error('Room not found')
    
    // 2. Create the Unlock Record in the Database
    const { error: unlockError } = await supabase
        .from('unlocked_contacts')
        .insert({
            student_id: user.id,
            room_id: roomId,
            amount_paid: 9
        })

    // 23505 is the Postgres error code for unique constraint violation (already paid)
    if (unlockError && unlockError.code !== '23505') { 
        console.error('Unlock Database Error:', unlockError)
        throw new Error('Failed to unlock contact')
    }

    // 3. Trigger WhatsApp API to Buzz the Owner!
    const ownerProfile = room.profiles as any
    const ownerPhone = ownerProfile?.phone

    if (ownerPhone) {
         // Temporarily using Meta's default 'hello_world' template just to test the connection.
         // We will swap this out for your custom template name!
         console.log("Triggering WhatsApp to Owner:", ownerPhone)
         await sendWhatsAppMessage(ownerPhone, 'hello_world', [])
    } else {
        console.log("Owner does not have a phone number on file.")
    }

    // 4. Redirect back to Room to perfectly trigger the Green "Unlocked!" UI state
    redirect(`/rooms/${roomId}?unlocked=success`)
}
