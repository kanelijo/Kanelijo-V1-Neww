'use server'

import { createAdminClient } from '@/utils/supabase/admin'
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

export async function fetchAllDevListingsAction() {
    const admin = createAdminClient()

    try {
        const [
            { data: rooms, error: roomsErr },
            { data: properties, error: propsErr },
            { data: libraries, error: libsErr },
            { data: shops, error: shopsErr }
        ] = await Promise.all([
            admin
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
                .order('created_at', { ascending: false }),

            admin
                .from('properties')
                .select('*')
                .order('created_at', { ascending: false }),

            admin
                .from('libraries')
                .select('*')
                .order('created_at', { ascending: false }),

            admin
                .from('shops')
                .select('*')
                .order('created_at', { ascending: false })
        ])

        if (roomsErr) console.warn('[fetchAllDevListingsAction] rooms error:', roomsErr)
        if (propsErr) console.warn('[fetchAllDevListingsAction] properties error:', propsErr)
        if (libsErr) console.warn('[fetchAllDevListingsAction] libraries error:', libsErr)
        if (shopsErr) console.warn('[fetchAllDevListingsAction] shops error:', shopsErr)

        return {
            rooms: rooms || [],
            properties: properties || [],
            libraries: libraries || [],
            shops: shops || []
        }
    } catch (err: any) {
        console.error('[fetchAllDevListingsAction] Global catch error:', err)
        return {
            rooms: [],
            properties: [],
            libraries: [],
            shops: [],
            error: err.message
        }
    }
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

export async function updateDevPropertyAction(propertyId: string, data: {
    title?: string
    price?: number
    description?: string
    status?: string
    property_type?: string
    listing_type?: string
    address?: string
    city?: string
    contact_name?: string
    contact_phone?: string
    contact_whatsapp?: string
    images?: string[]
}) {
    if (!propertyId) return { error: 'Property ID is required.' }

    const admin = createAdminClient()

    const payload: any = {}
    if (data.title !== undefined) payload.title = data.title.trim()
    if (data.price !== undefined) payload.price = Number(data.price)
    if (data.description !== undefined) payload.description = data.description
    if (data.status !== undefined) payload.status = data.status
    if (data.property_type !== undefined) payload.property_type = data.property_type
    if (data.listing_type !== undefined) payload.listing_type = data.listing_type
    if (data.address !== undefined) payload.address = data.address.trim()
    if (data.city !== undefined) payload.city = data.city.trim()
    if (data.contact_name !== undefined) payload.contact_name = data.contact_name.trim()
    if (data.contact_phone !== undefined) payload.contact_phone = data.contact_phone.trim()
    if (data.contact_whatsapp !== undefined) payload.contact_whatsapp = data.contact_whatsapp.trim()
    if (data.images !== undefined) payload.images = data.images

    const { data: updatedProp, error } = await admin
        .from('properties')
        .update(payload)
        .eq('id', propertyId)
        .select()
        .single()

    if (error) {
        console.error('[updateDevPropertyAction] Error:', error)
        return { error: error.message }
    }

    revalidatePath('/dev-dashboard')
    revalidatePath('/properties')
    revalidatePath(`/properties/${propertyId}`)
    revalidatePath('/dashboard')
    revalidatePath('/admin')
    revalidatePath('/')

    return { success: true, property: updatedProp }
}

export async function updateDevLibraryAction(libraryId: string, data: {
    title?: string
    description?: string
    monthly_fee?: number
    seating_capacity?: number
    address?: string
    landmark?: string
    images?: string[]
}) {
    if (!libraryId) return { error: 'Library ID is required.' }

    const admin = createAdminClient()

    const payload: any = {}
    if (data.title !== undefined) payload.title = data.title.trim()
    if (data.description !== undefined) payload.description = data.description
    if (data.monthly_fee !== undefined) payload.monthly_fee = Number(data.monthly_fee)
    if (data.seating_capacity !== undefined) payload.seating_capacity = Number(data.seating_capacity)
    if (data.address !== undefined) payload.address = data.address.trim()
    if (data.landmark !== undefined) payload.landmark = data.landmark.trim()
    if (data.images !== undefined) payload.images = data.images

    const { data: updatedLib, error } = await admin
        .from('libraries')
        .update(payload)
        .eq('id', libraryId)
        .select()
        .single()

    if (error) {
        console.error('[updateDevLibraryAction] Error:', error)
        return { error: error.message }
    }

    revalidatePath('/dev-dashboard')
    revalidatePath('/education')
    revalidatePath('/libraries')
    revalidatePath('/admin')
    revalidatePath('/')

    return { success: true, library: updatedLib }
}

export async function updateDevShopAction(shopId: string, data: {
    title?: string
    description?: string
    shop_type?: string
    price_range?: string
    address?: string
    landmark?: string
}) {
    if (!shopId) return { error: 'Shop ID is required.' }

    const admin = createAdminClient()

    const payload: any = {}
    if (data.title !== undefined) payload.title = data.title.trim()
    if (data.description !== undefined) payload.description = data.description
    if (data.shop_type !== undefined) payload.shop_type = data.shop_type
    if (data.price_range !== undefined) payload.price_range = data.price_range
    if (data.address !== undefined) payload.address = data.address.trim()
    if (data.landmark !== undefined) payload.landmark = data.landmark.trim()

    const { data: updatedShop, error } = await admin
        .from('shops')
        .update(payload)
        .eq('id', shopId)
        .select()
        .single()

    if (error) {
        console.error('[updateDevShopAction] Error:', error)
        return { error: error.message }
    }

    revalidatePath('/dev-dashboard')
    revalidatePath('/shops')
    revalidatePath('/admin')
    revalidatePath('/')

    return { success: true, shop: updatedShop }
}

export async function deleteDevListingAction(id: string, category: 'room' | 'property' | 'library' | 'shop') {
    if (!id) return { error: 'Listing ID is required.' }

    const admin = createAdminClient()

    try {
        if (category === 'room') {
            await admin.from('saved_rooms').delete().eq('room_id', id)
            await admin.from('room_views').delete().eq('room_id', id)
            await admin.from('room_ratings').delete().eq('room_id', id)
            await admin.from('room_image_hashes').delete().eq('room_id', id)
            const { error } = await admin.from('rooms').delete().eq('id', id)
            if (error) return { error: error.message }
        } else if (category === 'property') {
            const { error } = await admin.from('properties').delete().eq('id', id)
            if (error) return { error: error.message }
        } else if (category === 'library') {
            const { error } = await admin.from('libraries').delete().eq('id', id)
            if (error) return { error: error.message }
        } else if (category === 'shop') {
            const { error } = await admin.from('shops').delete().eq('id', id)
            if (error) return { error: error.message }
        }

        revalidatePath('/dev-dashboard')
        revalidatePath('/rooms')
        revalidatePath('/properties')
        revalidatePath('/education')
        revalidatePath('/shops')
        revalidatePath('/dashboard')
        revalidatePath('/admin')
        revalidatePath('/')

        return { success: true }
    } catch (err: any) {
        console.error('[deleteDevListingAction] Error:', err)
        return { error: err.message || 'Failed to delete listing.' }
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

export async function quickSetListingStatusAction(
    id: string, 
    category: 'room' | 'property' | 'library' | 'shop', 
    status: string
) {
    if (!id) return { error: 'ID is required.' }

    const admin = createAdminClient()
    const table = category === 'room' ? 'rooms' : category === 'property' ? 'properties' : category === 'library' ? 'libraries' : 'shops'

    const { error } = await admin
        .from(table)
        .update({ status: status })
        .eq('id', id)

    if (error) return { error: error.message }

    revalidatePath('/dev-dashboard')
    revalidatePath('/rooms')
    revalidatePath('/properties')
    return { success: true }
}
