'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { sendListingPublishedEmail } from '@/utils/sendListingEmail'
import { sendWhatsAppMessage } from '@/utils/sendWhatsApp'
import { resend, FROM_EMAIL, TEAM_EMAIL } from '@/lib/resend'
import { newListingEmailHtml } from '@/lib/emails/new-listing'

export async function submitRoomListing(formData: {
    title: string
    description: string
    roomType: string
    tenantType: string
    rentMonthly: number
    securityDeposit: number
    address: string
    landmark: string
    latitude: number | null
    longitude: number | null
    amenities: string[]
    images: string[]
    nearbyPlaces: { name: string, category: string, distance: string }[]
}) {
    const supabase = createClient()

    // 1. Get the current logged in user
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
        throw new Error('You must be logged in to post a property.')
    }

    // 2. Check free listing limit (2 rooms per owner) AND fetch Phone + Email
    const { data: profile } = await supabase
        .from('profiles')
        .select('phone, email, host_room_credits')
        .eq('id', user.id)
        .single()

    // Count owner's existing rooms
    const { count: existingRooms } = await supabase
        .from('rooms')
        .select('id', { count: 'exact', head: true })
        .eq('owner_id', user.id)

    const hasCredits = (profile?.host_room_credits || 0) > 0;
    let usingCredit = false;

    if ((existingRooms || 0) >= 2) {
        if (!hasCredits) {
            throw new Error('Free listing limit reached. Please purchase a Premium Host Add-on to list more rooms.')
        } else {
            usingCredit = true;
        }
    }

    // 3. Insert into Supabase 'rooms' table
    const { data, error } = await supabase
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
                address: formData.address,
                landmark: formData.landmark,
                latitude: formData.latitude,
                longitude: formData.longitude,
                amenities: formData.amenities,
                images: formData.images,
                nearby_places: formData.nearbyPlaces,
            }
        ])
        .select()
        .single()

    if (error) {
        console.error('Supabase Insert Error:', error)
        return { error: `Failed to publish listing: ${error.message}` }
    }

    // Deduct credit if one was used
    if (usingCredit && profile) {
        await supabase
            .from('profiles')
            .update({ host_room_credits: profile.host_room_credits - 1 })
            .eq('id', user.id)
    }

    // Fire email asynchronously using the explicit Profile Email
    const fullName = user.user_metadata?.full_name || 'Owner'
    const firstName = fullName.split(' ')[0]
    
    const targetEmail = user.email || profile?.email

    if (targetEmail) {
        const listingUrl = `https://kanelijo.com/rooms/${data.id}`
        await sendListingPublishedEmail(targetEmail, firstName, 'Room', formData.title, listingUrl).catch(console.error)
    }

    // Fire WhatsApp asynchronously (Vercel requires await so connection isn't aborted)
    if (profile?.phone) {
        await sendWhatsAppMessage(profile.phone, 'listing_published_success', [
            firstName,
            formData.title
        ]).catch(console.error)
    }

    // Notify Kanelijo team about the new room listing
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

    // Force Next.js to purge the edge cache and instantly show the new room globally
    revalidatePath('/rooms')

    // 3. Redirect to the newly created room
    redirect(`/rooms/${data.id}`)
}

export async function fetchNearbyEcosystem(lat: number, lng: number) {
    const supabase = createClient()
    
    // Fetch strictly verified data
    const { data: libraries } = await supabase.from('libraries').select('id, title, latitude, longitude')
    const { data: shops } = await supabase.from('shops').select('id, title, shop_type, latitude, longitude')
    
    const results: any[] = []
    
    // Haversine calculation to find places within 3km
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
                    results.push({
                        id: lib.id,
                        name: lib.title,
                        category: 'library',
                        distance: dist < 1 ? `${Math.round(dist * 1000)}m away` : `${Math.round(dist * 10) / 10}km away`,
                        distValue: dist, // for sorting
                        lat: lib.latitude.toString(),
                        lng: lib.longitude.toString()
                    })
                }
            }
        }
    }

    if (shops) {
        for (const shop of shops) {
            if (shop.latitude && shop.longitude) {
                const dist = calculateServerDistance(lat, lng, shop.latitude, shop.longitude)
                if (dist <= 3) {
                    results.push({
                        id: shop.id,
                        name: shop.title,
                        category: shop.shop_type || 'shop',
                        distance: dist < 1 ? `${Math.round(dist * 1000)}m away` : `${Math.round(dist * 10) / 10}km away`,
                        distValue: dist, // for sorting
                        lat: shop.latitude.toString(),
                        lng: shop.longitude.toString()
                    })
                }
            }
        }
    }

    // Sort by closest first and return top 5
    return results.sort((a, b) => a.distValue - b.distValue).slice(0, 5)
}
