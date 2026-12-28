'use server'

import { createAdminClient } from '@/utils/supabase/admin'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import {
    isNewListingEmailsEnabled,
    isMissingSiteSettingsTableError,
    NEW_LISTING_EMAILS_KEY,
} from '@/lib/site-settings'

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

export async function deleteSystemEntity(entityId: string, table: 'rooms' | 'properties' | 'libraries' | 'shops') {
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
    revalidatePath(`/${table}`)
    if (table === 'libraries' || table === 'shops') {
        revalidateTag(table)
    }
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
    const { data: approvedRoom, error: roomError } = await admin
        .from('rooms')
        .update({ status: 'Available', denial_reason: null })
        .eq('id', roomId)
        .select('id, title, landmark, address, owner_id')
        .maybeSingle()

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

    // Fire instant alert to subscribed users only if enabled in Admin Settings
    if (approvedRoom && (await isNewListingEmailsEnabled())) {
        fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'https://kanelijo.com' : 'http://localhost:3000'}/api/email/instant-alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                listingId: approvedRoom.id,
                listingTitle: approvedRoom.title,
                listingType: 'room',
                location: approvedRoom.landmark || approvedRoom.address,
                ownerId: approvedRoom.owner_id,
            }),
        }).catch(console.error)
    }

    revalidatePath('/admin')
    revalidatePath('/referral')
    revalidatePath('/rooms')
    revalidatePath('/dashboard')
    revalidatePath('/')
    revalidateTag(`room-${roomId}`)
    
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
    revalidateTag(`room-${roomId}`)
    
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

export async function approvePendingProperty(propertyId: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    const { data: approvedProperty, error } = await admin
        .from('properties')
        .update({ status: 'active' })
        .eq('id', propertyId)
        .select('id, title, address, city, user_id')
        .maybeSingle()

    if (error) {
        console.error("Error approving property:", error)
        return { error: error.message }
    }

    if (approvedProperty && (await isNewListingEmailsEnabled())) {
        fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'https://kanelijo.com' : 'http://localhost:3000'}/api/email/instant-alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                listingId: approvedProperty.id,
                listingTitle: approvedProperty.title,
                listingType: 'property',
                location: [approvedProperty.address, approvedProperty.city].filter(Boolean).join(', '),
                ownerId: approvedProperty.user_id,
            }),
        }).catch(console.error)
    }

    revalidatePath('/admin')
    revalidatePath('/properties')
    revalidatePath(`/properties/${propertyId}`)
    revalidatePath('/dashboard')
    revalidatePath('/')

    return { success: true }
}

export async function denyPendingProperty(propertyId: string, reason: string) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("Unauthorized")

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') throw new Error("Unauthorized: Admin only")

    const admin = createAdminClient()

    const { error } = await admin
        .from('properties')
        .update({ status: 'rejected' })
        .eq('id', propertyId)

    if (error) {
        console.error("Error rejecting property:", error)
        return { error: error.message }
    }

    if (reason) {
        console.log('Property rejected by admin:', { propertyId, reason })
    }

    revalidatePath('/admin')
    revalidatePath('/properties')
    revalidatePath(`/properties/${propertyId}`)
    revalidatePath('/dashboard')
    revalidatePath('/')

    return { success: true }
}

export async function updateNewListingEmailsSetting(enabled: boolean): Promise<{
    success?: boolean
    enabled?: boolean
    updatedAt?: string
    error?: string
    needsMigration?: boolean
}> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Unauthorized' }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') return { error: 'Unauthorized: Admin only' }

    const admin = createAdminClient()
    const now = new Date().toISOString()
    const { error } = await admin
        .from('site_settings')
        .upsert(
            {
                key: NEW_LISTING_EMAILS_KEY,
                value: { enabled: Boolean(enabled) },
                updated_at: now,
                updated_by: user.id,
            },
            { onConflict: 'key' }
        )

    if (error) {
        if (isMissingSiteSettingsTableError(error)) {
            return {
                error: 'The site_settings table is missing in Supabase. Run the SQL snippet below once to enable saving.',
                needsMigration: true,
            }
        }
        console.error('Error updating new listing emails setting:', error)
        return { error: error.message || 'Failed to update setting.' }
    }

    revalidatePath('/admin')
    return { success: true, enabled: Boolean(enabled), updatedAt: now }
}
