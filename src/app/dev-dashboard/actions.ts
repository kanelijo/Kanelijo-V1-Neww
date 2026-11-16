'use server'

import { createAdminClient } from '@/utils/supabase/admin'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'

const DEV_PASSCODE = process.env.DEV_DASHBOARD_KEY || 'team43dev'

export async function verifyDevPasscodeAction(passcode: string) {
    if (!passcode || passcode.trim() !== DEV_PASSCODE) {
        return { error: 'Invalid developer passcode. Please try again.' }
    }

    // Set 30-day authenticated developer cookie
    cookies().set('dev_auth', 'authenticated', {
        path: '/',
        maxAge: 60 * 60 * 24 * 30,
        httpOnly: true,
        sameSite: 'lax',
    })

    return { success: true }
}

export async function logoutDevAction() {
    cookies().delete('dev_auth')
    return { success: true }
}

export async function fetchAllDevRoomsAction() {
    const admin = createAdminClient()

    const { data: rooms, error } = await admin
        .from('rooms')
        .select(`
            id,
            title,
            description,
            rent_monthly,
            security_deposit,
            room_type,
            tenant_type,
            status,
            address,
            landmark,
            amenities,
            images,
            is_featured,
            owner_name,
            owner_phone,
            owner_id,
            created_at,
            profiles!owner_id (
                full_name,
                phone,
                email
            )
        `)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('[fetchAllDevRoomsAction] Error:', error)
        return { error: error.message, rooms: [] }
    }

    return { rooms: rooms || [] }
}

export async function updateDevRoomAction(roomId: string, data: {
    title?: string
    description?: string
    rent_monthly?: number
    security_deposit?: number
    room_type?: string
    tenant_type?: string
    status?: string
    address?: string
    landmark?: string
    amenities?: string[]
    images?: string[]
    is_featured?: boolean
    owner_name?: string
    owner_phone?: string
}) {
    if (!roomId) return { error: 'Room ID is required.' }

    const admin = createAdminClient()

    const payload: any = {}
    if (data.title !== undefined) payload.title = data.title.trim()
    if (data.description !== undefined) payload.description = data.description
    if (data.rent_monthly !== undefined) payload.rent_monthly = Number(data.rent_monthly)
    if (data.security_deposit !== undefined) payload.security_deposit = Number(data.security_deposit)
    if (data.room_type !== undefined) payload.room_type = data.room_type
    if (data.tenant_type !== undefined) payload.tenant_type = data.tenant_type
    if (data.status !== undefined) payload.status = data.status
    if (data.address !== undefined) payload.address = data.address.trim()
    if (data.landmark !== undefined) payload.landmark = data.landmark.trim()
    if (data.amenities !== undefined) payload.amenities = data.amenities
    if (data.images !== undefined) payload.images = data.images
    if (data.is_featured !== undefined) payload.is_featured = Boolean(data.is_featured)
    if (data.owner_name !== undefined) payload.owner_name = data.owner_name?.trim() || null
    if (data.owner_phone !== undefined) payload.owner_phone = data.owner_phone?.trim() || null

    const { data: updatedRoom, error } = await admin
        .from('rooms')
        .update(payload)
        .eq('id', roomId)
        .select()
        .single()

    if (error) {
        console.error('[updateDevRoomAction] Error:', error)
        return { error: error.message }
    }

    revalidatePath('/dev-dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)
    revalidatePath('/dashboard')
    revalidatePath('/admin')
    revalidatePath('/')

    return { success: true, room: updatedRoom }
}

export async function deleteDevRoomAction(roomId: string) {
    if (!roomId) return { error: 'Room ID is required.' }

    const admin = createAdminClient()

    try {
        // 1. Clean up potential child relationships that might not have ON DELETE CASCADE
        await admin.from('saved_rooms').delete().eq('room_id', roomId)
        await admin.from('room_views').delete().eq('room_id', roomId)
        await admin.from('room_ratings').delete().eq('room_id', roomId)
        await admin.from('room_image_hashes').delete().eq('room_id', roomId)

        // 2. Delete the room record itself using service role key (bypasses RLS)
        const { error } = await admin
            .from('rooms')
            .delete()
            .eq('id', roomId)

        if (error) {
            console.error('[deleteDevRoomAction] Error:', error)
            return { error: error.message }
        }

        revalidatePath('/dev-dashboard')
        revalidatePath('/rooms')
        revalidatePath(`/rooms/${roomId}`)
        revalidatePath('/dashboard')
        revalidatePath('/admin')
        revalidatePath('/')

        return { success: true }
    } catch (err: any) {
        console.error('[deleteDevRoomAction] Catch error:', err)
        return { error: err.message || 'Failed to delete room.' }
    }
}

export async function quickToggleFeaturedAction(roomId: string, isFeatured: boolean) {
    if (!roomId) return { error: 'Room ID is required.' }

    const admin = createAdminClient()
    const { error } = await admin
        .from('rooms')
        .update({ is_featured: isFeatured })
        .eq('id', roomId)

    if (error) return { error: error.message }

    revalidatePath('/dev-dashboard')
    revalidatePath('/rooms')
    revalidatePath('/')
    return { success: true }
}

export async function quickSetStatusAction(roomId: string, status: string) {
    if (!roomId) return { error: 'Room ID is required.' }

    const admin = createAdminClient()
    const { error } = await admin
        .from('rooms')
        .update({ status: status })
        .eq('id', roomId)

    if (error) return { error: error.message }

    revalidatePath('/dev-dashboard')
    revalidatePath('/rooms')
    revalidatePath(`/rooms/${roomId}`)
    return { success: true }
}
