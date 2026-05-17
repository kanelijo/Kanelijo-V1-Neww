'use server'

import { createAdminClient } from '@/utils/supabase/admin'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteSystemUser(targetUserId: string) {
    if (!targetUserId) throw new Error('No user ID provided.')

    // 1. Verify caller is actually an admin (double security check)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) throw new Error('Unauthorized')
    
    const { data: callerProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
        
    if (callerProfile?.role !== 'admin') {
        throw new Error('Access Denied: High-level admin capability only.')
    }

    // 2. Perform safe deletion using Service Role key
    const admin = createAdminClient()
    
    // Using admin.auth.admin.deleteUser deletes the auth.users record.
    // In Supabase, if set up correctly, foreign keys (like profiles) will cascade delete.
    const { error } = await admin.auth.admin.deleteUser(targetUserId)

    if (error) {
        console.error('Failed to delete user:', error.message)
        throw new Error(error.message)
    }

    // Attempt to manually clear out profile just in case cascade is off 
    // (doesn't hurt, since the service role bypasses RLS)
    await admin.from('profiles').delete().eq('id', targetUserId)

    revalidatePath('/admin')
    
    return { success: true }
}

export async function deleteSystemEntity(entityId: string, table: 'rooms' | 'libraries' | 'shops') {
    if (!entityId || !table) throw new Error('Invalid arguments.')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')
    
    const { data: callerProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (callerProfile?.role !== 'admin') throw new Error('Access Denied.')

    const admin = createAdminClient()
    const { error } = await admin.from(table).delete().eq('id', entityId)

    if (error) {
        console.error(`Failed to delete from ${table}:`, error.message)
        throw new Error(error.message)
    }

    revalidatePath('/admin')
    return { success: true }
}

export async function toggleFeaturedRoom(roomId: string, isFeatured: boolean) {
    if (!roomId) throw new Error('No room ID provided.')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')
    
    const { data: callerProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (callerProfile?.role !== 'admin') throw new Error('Access Denied: Admin only.')

    const admin = createAdminClient()
    const { error } = await admin
        .from('rooms')
        .update({ is_featured: isFeatured })
        .eq('id', roomId)

    if (error) {
        console.error('Failed to toggle featured:', error.message)
        throw new Error(error.message)
    }

    revalidatePath('/admin')
    revalidatePath('/rooms')
    return { success: true }
}
