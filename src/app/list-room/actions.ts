'use server'

import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { sendListingPublishedEmail } from '@/utils/sendListingEmail'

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

    // 2. Insert into Supabase 'rooms' table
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

    // Fire email asynchronously
    if (user.email) {
        const fullName = user.user_metadata?.full_name || 'Owner'
        const firstName = fullName.split(' ')[0]
        const listingUrl = `https://team.kanelijo.com/rooms/${data.id}`
        sendListingPublishedEmail(user.email, firstName, 'Room', formData.title, listingUrl).catch(console.error)
    }

    // 3. Redirect to the newly created room
    redirect(`/rooms/${data.id}`)
}
