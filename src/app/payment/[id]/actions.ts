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

    // 1. Fetch the Room to get the Owner's Phone Number AND Room Title
    const { data: room } = await supabase
        .from('rooms')
        .select(`
            title,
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

    // Fetch Student profile to notify them too!
    const { data: studentProfile } = await supabase
        .from('profiles')
        .select('full_name, phone')
        .eq('id', user.id)
        .single()

    if (ownerPhone) {
         console.log("Triggering WhatsApp to Owner:", ownerPhone)
         // Template 1: Notify the Owner
         await sendWhatsAppMessage(ownerPhone, 'owner_contact_unlocked', [
             ownerProfile?.full_name?.split(' ')[0] || 'Host', 
             room.title || 'your room'
         ])
    } else {
        console.log("Owner does not have a phone number on file.")
    }

    if (studentProfile?.phone) {
        console.log("Triggering WhatsApp Receipt to Student:", studentProfile.phone)
        // Template 2: Notify the Student who paid
        await sendWhatsAppMessage(studentProfile.phone, 'student_unlock_receipt', [
            studentProfile.full_name?.split(' ')[0] || 'Student',
            room.title || 'the room',
            ownerPhone || 'N/A'
        ])
    }

    return { success: true }
}
