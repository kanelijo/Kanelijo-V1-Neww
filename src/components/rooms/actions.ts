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
