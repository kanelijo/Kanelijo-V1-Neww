'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { sendListingPublishedEmail } from '@/utils/sendListingEmail'
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'
import { sendAdminListingAlert } from '@/lib/emails/admin-notifications'
import { getNextListingCreditAmount } from '@/lib/referral-constants'
import { isNewListingEmailsEnabled } from '@/lib/site-settings'

/**
 * Check if the current user needs to pay to list another room.
 * Returns: { needsPayment, currentCount, nextPackStart }
 * Pack logic: 1st & 2nd rooms free. Rooms 3-5 = ₹49. Rooms 6-9 = another ₹49. Infinite blocks of 4.
 */
export async function checkRoomListingEligibility() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Not authenticated", needsPayment: false, currentCount: 0 }
    const { count } = await supabase.from("rooms").select("id", { count: "exact", head: true }).eq("owner_id", user.id)
    return {
        needsPayment: false,
        currentCount: count || 0,
        nextPackStart: (count || 0) + 1,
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
    ownerName?: string
    ownerPhone?: string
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

    // Check if user is an active referrer (for bounty payout)
    const { data: refProfile } = await supabase
        .from('referrer_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

    const isReferrer = !!refProfile
    const isAdmin = profile?.role === 'admin'
    const roomStatus = isAdmin ? 'Available' : 'Pending'

    // Helper for Haversine distance
    // Proximity check removed to allow multiple rooms in same building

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
                owner_name: formData.ownerName || null,
                owner_phone: formData.ownerPhone || null,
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

    // 7. Send Notifications & Rewards

    // Send a confirmation email to the Kanelijo team AND the user
    if (process.env.RESEND_API_KEY) {
        const recipients = Array.from(new Set([TEAM_EMAIL, user.email].filter((e): e is string => Boolean(e && e.trim()))))
        if (recipients.length > 0) {
            resend.emails.send({
                from: FROM_EMAIL,
                to: recipients,
                subject: roomStatus === 'Pending'
                    ? `[Approval Required] New Room "${formData.title}" submitted on Kanelijo`
                    : `[New Room] "${formData.title}" just listed on Kanelijo`,
                html: newListingEmailHtml({
                    type: 'room',
                    title: formData.title,
                    ownerName: fullName,
                    ownerEmail: user.email || '',
                    listingId: data.id,
                    location: formData.landmark || formData.address,
                    price: `${formData.rentMonthly}/month`,
                    adminReview: roomStatus === 'Pending',
                }),
            }).catch(console.error)
        }
    }

    if (isReferrer) {
        // Credit incremental reward based on the ₹5–₹100 cumulative milestone ladder
        const { count: priorCount } = await adminSupabase
            .from('rooms')
            .select('id', { count: 'exact', head: true })
            .eq('owner_id', user.id)
            .neq('id', data.id)
            .neq('status', 'Rejected')

        const creditAmount = getNextListingCreditAmount(priorCount || 0)

        if (creditAmount > 0) {
            const { error: walletError } = await adminSupabase
                .from('wallet_transactions')
                .insert({
                    user_id: user.id,
                    amount: creditAmount,
                    type: 'listing_credit',
                    status: 'pending'
                })

            if (walletError) {
                console.error('Error inserting wallet credit:', walletError)
            }
        }
    }

    if (roomStatus === 'Available' && (await isNewListingEmailsEnabled())) {
        // Fire instant alert to all subscribed users only when published directly and enabled in Admin Settings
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

