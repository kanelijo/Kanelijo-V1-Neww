'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleSaveRoom(roomId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'You must be logged in to save rooms.' }
    }

    // Check if already saved
    const { data: existingSave } = await supabase
        .from('saved_rooms')
        .select('*')
        .eq('user_id', user.id)
        .eq('room_id', roomId)
        .single()

    if (existingSave) {
        // Unsave it
        const { error } = await supabase
            .from('saved_rooms')
            .delete()
            .eq('id', existingSave.id)

        if (error) return { error: error.message }
    } else {
        // Save it
        const { error } = await supabase
            .from('saved_rooms')
            .insert([{ user_id: user.id, room_id: roomId }])

        if (error) return { error: error.message }
    }

    revalidatePath('/dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)

    return { success: true }
}

export async function checkIsSaved(roomId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return false

    const { data } = await supabase
        .from('saved_rooms')
        .select('id')
        .eq('user_id', user.id)
        .eq('room_id', roomId)
        .single()

    return !!data
}
