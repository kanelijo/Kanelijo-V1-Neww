'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { sendListingPublishedEmail } from '@/utils/sendListingEmail'
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'
import { sendAdminListingAlert } from '@/lib/emails/admin-notifications'

/**
 * Check if the current user needs to pay to list another room.
 * Returns: { needsPayment, currentCount, nextPackStart }
 * Pack logic: 1st & 2nd rooms free. Rooms 3-5 = ₹49. Rooms 6-9 = another ₹49. Infinite blocks of 4.
 */
export async function checkRoomListingEligibility() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated', needsPayment: false, currentCount: 0 }
    }

    const { count, error } = await supabase
        .from('rooms')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)

    if (error) {
        return { error: error.message, needsPayment: false, currentCount: 0 }
    }

    const currentCount = count || 0

    // 1st & 2nd rooms = free (count 0, 1)
    // Rooms 3-5 = pack 1 (count 2, 3, 4 → need payment at count 2)
    // Rooms 6-9 = pack 2 (count 5, 6, 7, 8 → need payment at count 5)
    // Rooms 10-13 = pack 3 (count 9 → need payment at count 9)
    // Pattern: payment needed when count >= 2 and (count - 2) % 4 === 0
    let needsPayment = false
    if (currentCount < 2) {
        needsPayment = false // first 2 rooms are free
    } else if (currentCount === 2) {
        needsPayment = true // entering pack 1 (rooms 3-5)
    } else {
        // After the first paid pack (rooms 3-5), every 4 rooms triggers a new pack
        // Pack boundaries: 2, 6, 10, 14, ... → (count - 2) % 4 === 0
        needsPayment = (currentCount - 2) % 4 === 0
    }

    return {
        needsPayment,
        currentCount,
        nextPackStart: currentCount + 1,
    }
}

export async function submitRoomListing(formData: {
    title: string
    description: string
    roomType: string
    tenantType: string
    rentMonthly: number
    securityDeposit: number
    address: string
    landmark: string
    nearbyLandmark?: string
    latitude: number | null
    longitude: number | null
    amenities: string[]
    images: string[]
    nearbyPlaces: { name: string, category: string, distance: string }[]
    imageHashes?: string[]
}) {
    const supabase = createClient()
    const adminSupabase = createAdminClient()

    // 1. Get the current logged in user
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
        return { error: 'You must be logged in to post a property.' }
    }

    // 2. Fetch Phone + Email + Role
    const { data: profile } = await supabase
        .from('profiles')
        .select('phone, email, role')
        .eq('id', user.id)
        .single()

    const isReferrer = profile?.role === 'referrer'
    const roomStatus = isReferrer ? 'Pending' : 'Available'

    // Helper for Haversine distance
    function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
    }

    // 3. Proximity check (10 meters = 0.01 km)
    if (formData.latitude && formData.longitude) {
        const { data: existingRooms } = await adminSupabase
            .from('rooms')
            .select('id, latitude, longitude')
        
        if (existingRooms) {
            for (const room of existingRooms) {
                if (room.latitude && room.longitude) {
                    const dist = calculateDistance(formData.latitude, formData.longitude, room.latitude, room.longitude)
                    if (dist <= 0.01) { // 10 meters
                        return { error: 'A room listing already exists within 10 meters of these coordinates.' }
                    }
                }
            }
        }
    }

    // 4. Duplicate Image hash check
    if (formData.imageHashes && formData.imageHashes.length > 0) {
        const { data: duplicateHashes } = await adminSupabase
            .from('room_image_hashes')
            .select('hash')
            .in('hash', formData.imageHashes)
        
        if (duplicateHashes && duplicateHashes.length > 0) {
            return { error: 'One or more of your uploaded images has already been submitted on our platform. Duplicate listings are blocked.' }
        }
    }

    // 5. Insert into Supabase 'rooms' table
    const { data, error } = await adminSupabase
        .from('rooms')
        .insert([
            {
                owner_id: user.id,
                title: formData.title,
                description: formData.description,
                room_type: formData.roomType,
                tenant_type: formData.tenantType,
                rent_monthly: formData.rentMonthly,
                security_deposit: formData.securityDeposit,
                address: formData.nearbyLandmark 
                    ? `${formData.address} (${formData.nearbyLandmark})`
                    : formData.address,
                landmark: formData.landmark,
                latitude: formData.latitude,
                longitude: formData.longitude,
                amenities: formData.amenities,
                images: formData.images,
                nearby_places: formData.nearbyPlaces,
                status: roomStatus
            }
        ])
        .select()
        .single()

    if (error) {
        console.error('Supabase Insert Error:', error)
        return { error: `Failed to publish listing: ${error.message}` }
    }

    // 6. Save image hashes if successful
    if (formData.imageHashes && formData.imageHashes.length > 0) {
        const hashInserts = formData.imageHashes.map(h => ({
            hash: h,
            room_id: data.id
        }))
        const { error: hashError } = await adminSupabase
            .from('room_image_hashes')
            .insert(hashInserts)
        if (hashError) {
            console.error('Error inserting image hashes:', hashError)
        }
    }

    const fullName = user.user_metadata?.full_name || 'Owner'

    // 7. Send Notifications
    if (isReferrer) {
        // Send alert to admin for referrer review
        await sendAdminListingAlert({
            referrerName: fullName,
            roomTitle: formData.title,
            roomId: data.id,
            price: formData.rentMonthly,
            location: formData.landmark || formData.address
        })
    } else {
        // Standard owner listing notifications
        resend.emails.send({
            from: FROM_EMAIL,
            to: [TEAM_EMAIL],
            subject: `[New Room] "${formData.title}" just listed on Kanelijo`,
            html: newListingEmailHtml({
                type: 'room',
                title: formData.title,
                ownerName: fullName,
                ownerEmail: user.email || '',
                listingId: data.id,
                location: formData.landmark || formData.address,
                price: `${formData.rentMonthly}/month`,
            }),
        }).catch(console.error)

        // Fire instant alert to all subscribed students
        fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL ? 'https://kanelijo.com' : 'http://localhost:3000'}/api/email/instant-alert`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                listingId: data.id,
                listingTitle: formData.title,
                listingType: 'room',
                location: formData.landmark || formData.address,
                ownerId: user.id,
            }),
        }).catch(console.error)
    }

    // Force Next.js to purge the edge cache and instantly show the new room globally
    revalidatePath('/rooms')

    // Return success with the new room ID (client will show celebration screen)
    return { success: true, roomId: data.id }
}


export async function fetchNearbyEcosystem(lat: number, lng: number) {
    const supabase = createClient()
    
    // Fetch strictly verified data
    const { data: libraries } = await supabase.from('libraries').select('id, title, latitude, longitude')
    const { data: shops } = await supabase.from('shops').select('id, title, shop_type, latitude, longitude')
    // Also fetch nearby_places from other rooms to propagate ecosystem knowledge
    const { data: nearbyRooms } = await supabase.from('rooms').select('id, latitude, longitude, nearby_places')
    
    const results: any[] = []
    const seenNames = new Set<string>()
    
    // Haversine calculation to find places within radius
    function calculateServerDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
    }

    if (libraries) {
        for (const lib of libraries) {
            if (lib.latitude && lib.longitude) {
                const dist = calculateServerDistance(lat, lng, lib.latitude, lib.longitude)
                if (dist <= 3) {
                    const name = lib.title
                    if (!seenNames.has(name)) {
                        seenNames.add(name)
                        results.push({
                            id: lib.id,
                            name,
                            category: 'library',
                            distance: dist < 1 ? `${Math.round(dist * 1000)}m away` : `${Math.round(dist * 10) / 10}km away`,
                            distValue: dist,
                            lat: lib.latitude.toString(),
                            lng: lib.longitude.toString()
                        })
                    }
                }
            }
        }
    }

    if (shops) {
        for (const shop of shops) {
            if (shop.latitude && shop.longitude) {
                const dist = calculateServerDistance(lat, lng, shop.latitude, shop.longitude)
                if (dist <= 3) {
                    const name = shop.title
                    if (!seenNames.has(name)) {
                        seenNames.add(name)
                        results.push({
                            id: shop.id,
                            name,
                            category: shop.shop_type || 'shop',
                            distance: dist < 1 ? `${Math.round(dist * 1000)}m away` : `${Math.round(dist * 10) / 10}km away`,
                            distValue: dist,
                            lat: shop.latitude.toString(),
                            lng: shop.longitude.toString()
                        })
                    }
                }
            }
        }
    }

    // Cross-room propagation: surface nearby_places from rooms within 200m
    if (nearbyRooms) {
        for (const room of nearbyRooms) {
            if (room.latitude && room.longitude && room.nearby_places && Array.isArray(room.nearby_places)) {
                const roomDist = calculateServerDistance(lat, lng, room.latitude, room.longitude)
                if (roomDist <= 0.2) { // 200m radius
                    for (const place of room.nearby_places) {
                        const placeName = place.name || place.title
                        if (placeName && !seenNames.has(placeName)) {
                            seenNames.add(placeName)
                            results.push({
                                id: `room-place-${room.id}-${placeName}`,
                                name: placeName,
                                category: place.category || 'nearby',
                                distance: place.distance || `~${Math.round(roomDist * 1000)}m away`,
                                distValue: roomDist,
                                source: 'community' // indicates this was shared by another room lister
                            })
                        }
                    }
                }
            }
        }
    }

    // Sort by closest first and return top 8
    return results.sort((a, b) => a.distValue - b.distValue).slice(0, 8)
}

