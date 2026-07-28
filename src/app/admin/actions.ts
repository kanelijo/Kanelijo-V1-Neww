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

export async function approvePendingRoom(roomId: string, ownerId: string) {
    const supabase = createClient()
    
    // 1. Verify admin role
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    // 2. Update Room Status to 'Available'
    const { error: roomError } = await admin
        .from('rooms')
        .update({ status: 'Available', denial_reason: null })
        .eq('id', roomId)

    if (roomError) {
        console.error("Error updating room status:", roomError)
        return { error: roomError.message }
    }

    // 3. Find the pending wallet transaction for this listing credit and complete it
    const { data: pendingTxs } = await admin
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', ownerId)
        .eq('type', 'listing_credit')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(1)

    if (pendingTxs && pendingTxs.length > 0) {
        const { error: walletError } = await admin
            .from('wallet_transactions')
            .update({ status: 'completed' })
            .eq('id', pendingTxs[0].id)
            
        if (walletError) {
            console.error("Error updating wallet transaction:", walletError)
        }
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    revalidatePath('/rooms')
    
    return { success: true }
}

export async function denyPendingRoom(roomId: string, ownerId: string, reason: string) {
    const supabase = createClient()
    
    // 1. Verify admin role
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    // 2. Update Room Status to 'Rejected' and set denial reason
    const { error: roomError } = await admin
        .from('rooms')
        .update({ 
            status: 'Rejected',
            denial_reason: reason || 'Listing details do not meet verification criteria.'
        })
        .eq('id', roomId)

    if (roomError) {
        console.error("Error rejecting room status:", roomError)
        return { error: roomError.message }
    }

    // 3. Mark corresponding listing_credit transaction as rejected with denial reason
    const { data: pendingTxs } = await admin
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', ownerId)
        .eq('type', 'listing_credit')
        .eq('status', 'pending')
        .order('created_at', { ascending: true })
        .limit(1)

    if (pendingTxs && pendingTxs.length > 0) {
        await admin
            .from('wallet_transactions')
            .update({ 
                status: 'rejected',
                denial_reason: reason || 'Room listing verification was rejected by admin.'
            })
            .eq('id', pendingTxs[0].id)
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    revalidatePath('/rooms')
    
    return { success: true }
}

export async function approveWithdrawalRequest(transactionId: string) {
    const supabase = createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    const { error } = await admin
        .from('wallet_transactions')
        .update({ status: 'completed' })
        .eq('id', transactionId)
        .eq('type', 'withdrawal')

    if (error) {
        console.error("Error approving withdrawal:", error)
        return { error: error.message }
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    
    return { success: true }
}

export async function denyWithdrawalRequest(transactionId: string, reason: string) {
    const supabase = createClient()
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")
    
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    const { error } = await admin
        .from('wallet_transactions')
        .update({ 
            status: 'rejected',
            denial_reason: reason || 'Withdrawal request rejected by admin.'
        })
        .eq('id', transactionId)
        .eq('type', 'withdrawal')

    if (error) {
        console.error("Error denying withdrawal:", error)
        return { error: error.message }
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    
    return { success: true }
}
