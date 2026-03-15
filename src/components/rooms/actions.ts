'use server'

import { createClient } from '@/utils/supabase/server'

export async function logInquiry(roomId: string, ownerId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not logged in' }

    // Don't log if owner is viewing their own room
    if (user.id === ownerId) return { success: true }

    // Check if inquiry already exists to avoid spamming the owner's dashboard
    const { data: existing } = await supabase
        .from('inquiries')
        .select('id')
        .eq('room_id', roomId)
        .eq('student_id', user.id)
        .single()

    if (!existing) {
        await supabase
            .from('inquiries')
            .insert({
                room_id: roomId,
                student_id: user.id,
                owner_id: ownerId
            })
    }
    
    return { success: true }
}

export async function requestBooking({ 
    roomId, 
    ownerId, 
    checkInDate, 
    durationMonths, 
    message 
}: { 
    roomId: string; 
    ownerId: string; 
    checkInDate: string; 
    durationMonths: number; 
    message: string;
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'You must be logged in to book a room.' }

    // Prevent booking own room
    if (user.id === ownerId) return { error: 'You cannot book your own property.' }

    // Check if a pending or approved booking already exists for this user and room
    const { data: existingBooking } = await supabase
        .from('bookings')
        .select('id, status')
        .eq('room_id', roomId)
        .eq('user_id', user.id)
        .in('status', ['pending', 'approved'])
        .single()

    if (existingBooking) {
        return { error: `You already have a ${existingBooking.status} booking for this room.` }
    }

    const { error } = await supabase
        .from('bookings')
        .insert({
            room_id: roomId,
            user_id: user.id,
            owner_id: ownerId,
            check_in_date: checkInDate,
            duration_months: durationMonths,
            message: message || null
        })

    if (error) {
        console.error("Booking error:", error)
        return { error: 'Failed to submit booking request. Please try again.' }
    }

    return { success: true }
}
